import { MikroORM } from "@mikro-orm/core";
import type { TestingModule } from "@nestjs/testing";
import { Test } from "@nestjs/testing";
import { TerminusModule } from "@nestjs/terminus";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import { HealthCheckDto } from "@panteon/gateway/infrastructure/health/dtos/health-check.dto";
import { HealthChecksDto } from "@panteon/gateway/infrastructure/health/dtos/health-checks.dto";
import { HealthConnectionDto } from "@panteon/gateway/infrastructure/health/dtos/health-connection.dto";
import { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";
import type { TValRedConfigurationStatus } from "@panteon/gateway/infrastructure/val-red/val-red.types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("HealthService dependency reporting", () => {
  let module: TestingModule;
  let service: HealthService;
  const connection = { isConnected: vi.fn<() => Promise<boolean>>() };
  const queue = {
    getConfigurationStatus: vi.fn<() => TValRedConfigurationStatus>(),
    ping: vi.fn<() => Promise<boolean>>(),
  };

  beforeEach(async () => {
    connection.isConnected.mockReset().mockResolvedValue(true);
    queue.getConfigurationStatus.mockReset().mockReturnValue("configured");
    queue.ping.mockReset().mockResolvedValue(true);
    module = await Test.createTestingModule({
      imports: [TerminusModule.forRoot({ logger: false })],
      providers: [
        HealthService,
        { provide: MikroORM, useValue: { em: { getConnection: () => connection } } },
        { provide: ValRedService, useValue: queue },
        {
          provide: postgresConfig.KEY,
          useValue: {
            database: "panteon",
            driverOptions: { ssl: true },
            host: "postgres",
            password: "postgres-secret",
            port: 5432,
            username: "postgres-user",
          },
        },
        {
          provide: valRedConfig.KEY,
          useValue: {
            database: "0",
            host: "queue",
            password: "queue-secret",
            port: "6379",
            tls: "false",
            username: "queue-user",
          },
        },
      ],
    }).compile();
    await module.init();
    service = module.get(HealthService);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await module.close();
  });

  it("returns DTO instances with safe details for healthy dependencies", async () => {
    const result = await service.check();

    expect(result).toBeInstanceOf(HealthStatusDto);
    expect(result.details).toBeInstanceOf(HealthChecksDto);
    expect(result.details.postgres).toBeInstanceOf(HealthCheckDto);
    expect(result.details.postgres?.connection).toBeInstanceOf(HealthConnectionDto);
    expect(result.details).toMatchObject({
      postgres: {
        connection: { database: "panteon", host: "postgres", port: 5432, tls: true },
        status: "up",
      },
      queue: {
        configurationStatus: "configured",
        connection: { database: "0", host: "queue", port: 6379, tls: false },
        status: "up",
      },
    });
    expect(JSON.stringify(result)).not.toMatch(/secret|username|password|postgres-user|queue-user/);
  });

  it("keeps an unconfigured queue out of readiness failures", async () => {
    queue.getConfigurationStatus.mockReturnValue("unconfigured");

    const result = await service.check();

    expect(result.status).toBe("ok");
    expect(result.details.queue).toMatchObject({ configurationStatus: "unconfigured", status: "up" });
    expect(queue.ping).not.toHaveBeenCalled();
  });

  it("reports invalid queue settings without attempting a connection", async () => {
    queue.getConfigurationStatus.mockReturnValue("invalid");

    const result = await service.check();

    expect(result.status).toBe("error");
    expect(result.error?.queue).toMatchObject({ configurationStatus: "invalid", status: "down" });
    expect(queue.ping).not.toHaveBeenCalled();
  });

  it("reports queue failure and recovery without changing liveness", async () => {
    queue.ping.mockResolvedValue(false);

    expect((await service.check()).details.queue?.status).toBe("down");
    expect((await service.live()).status).toBe("ok");

    queue.ping.mockResolvedValue(true);

    expect((await service.check()).status).toBe("ok");
  });

  it("redacts PostgreSQL errors while retaining failure metadata", async () => {
    connection.isConnected.mockRejectedValue(new Error("postgres-secret postgres-user"));

    const result = await service.check();

    expect(result.status).toBe("error");
    expect(result.error?.postgres).toMatchObject({
      connection: { host: "postgres" },
      message: "PostgreSQL connection unavailable",
      status: "down",
    });
    expect(JSON.stringify(result)).not.toMatch(/postgres-secret|postgres-user/);
  });

  it("redacts queue errors while retaining failure metadata", async () => {
    queue.ping.mockRejectedValue(new Error("queue-secret queue-user"));

    const result = await service.check();

    expect(result.status).toBe("error");
    expect(result.error?.queue).toMatchObject({
      connection: { host: "queue" },
      message: "Queue connection unavailable",
      status: "down",
    });
    expect(JSON.stringify(result)).not.toMatch(/queue-secret|queue-user/);
  });

  it("bounds dependency checks and reports timeouts as unhealthy", async () => {
    vi.useFakeTimers();
    connection.isConnected.mockReturnValue(new Promise(() => undefined));
    queue.ping.mockReturnValue(new Promise(() => undefined));

    const resultPromise = service.check();
    await vi.advanceTimersByTimeAsync(1000);
    const result = await resultPromise;

    expect(result.status).toBe("error");
    expect(result.details.postgres?.status).toBe("down");
    expect(result.details.queue?.status).toBe("down");
  });

  it("runs liveness without contacting either dependency", async () => {
    const result = await service.live();

    expect(result.status).toBe("ok");
    expect(result.details.postgres).toBeUndefined();
    expect(result.details.queue).toBeUndefined();
    expect(connection.isConnected).not.toHaveBeenCalled();
    expect(queue.ping).not.toHaveBeenCalled();
  });
});
