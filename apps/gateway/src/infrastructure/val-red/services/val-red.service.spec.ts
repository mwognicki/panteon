import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";
import type Redis from "ioredis";
import { describe, expect, it, vi } from "vitest";

describe("ValRedService connectivity reporting", () => {
  it.each(["unconfigured", "invalid"] as const)(
    "keeps %s configuration nonfatal without a client",
    async (status) => {
      const service = new ValRedService({ status });

      service.onModuleInit();

      expect(service.getConfigurationStatus()).toBe(status);
      expect(service.getClient()).toBeUndefined();
      expect(await service.ping()).toBe(false);
    },
  );

  it("keeps configured connection failures distinct from an absent backend", async () => {
    const service = new ValRedService({
      connection: {
        database: 0,
        host: "queue",
        password: "test-password",
        port: 6379,
        tls: false,
        username: "default",
      },
      status: "configured",
    });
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
