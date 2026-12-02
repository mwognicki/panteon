import { Logger } from "@nestjs/common";
import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";
import type Redis from "ioredis";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CONNECTION_CONFIG = {
  database: "0",
  host: "queue",
  password: "test-password",
  port: "6379",
  tls: "false",
  username: "default",
};

describe("ValRedService connectivity reporting", () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { config: {}, name: "absent settings", status: "unconfigured" },
    {
      config: { database: "", host: "", password: "", port: "", tls: "", username: "" },
      name: "empty deployment placeholders",
      status: "unconfigured",
    },
    {
      config: { password: CONNECTION_CONFIG.password },
      name: "partial settings",
      status: "invalid",
    },
    {
      config: { ...CONNECTION_CONFIG, port: "invalid" },
      name: "malformed settings",
      status: "invalid",
    },
  ])("classifies $name as $status without failing startup", async ({ config, status }) => {
    const service = new ValRedService(config);

    service.onModuleInit();

    expect(service.getConfigurationStatus()).toBe(status);
    expect(service.getClient()).toBeUndefined();
    expect(await service.ping()).toBe(false);
  });

  it("reports invalid field names without exposing credentials", () => {
    new ValRedService({ ...CONNECTION_CONFIG, port: "invalid" });

    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      "ValRed connectivity disabled: missing or invalid port",
    );
  });

  it("keeps configured connection failures distinct from an absent backend", async () => {
    const service = new ValRedService(CONNECTION_CONFIG);
    const client = {
      ping: vi.fn().mockRejectedValue(new Error("Authentication failed")),
    };
    vi.spyOn(service, "getClient").mockReturnValue(client as unknown as Redis);

    expect(await service.ping()).toBe(false);
    expect(service.getConfigurationStatus()).toBe("configured");

    client.ping.mockResolvedValue("PONG");

    expect(await service.ping()).toBe(true);
  });
});
