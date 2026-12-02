import { toHealthConnectionDto, toHealthStatusDto } from "@panteon/gateway/infrastructure/health/mappers/health.mapper";
import { describe, expect, it } from "vitest";

describe("health response redaction", () => {
  it("drops extra credential fields from all Terminus result sections", () => {
    const check = {
      connection: { host: "queue", password: "secret", username: "private-user" },
      password: "secret",
      status: "down" as const,
    };
    const checks = { queue: check, unexpected: check };
    const result = toHealthStatusDto({
      details: checks,
      error: checks,
      info: checks,
      status: "error",
    });

    expect(result.details.queue?.connection?.host).toBe("queue");
    expect(JSON.stringify(result)).not.toMatch(/secret|password|username|private-user|unexpected/);
  });

  it("does not expose credentials embedded in a misplaced connection URL", () => {
    const connection = toHealthConnectionDto({
      host: "redis://private-user:secret@queue:6379",
      port: "invalid",
    });

    expect(connection.host).toBeUndefined();
    expect(connection.port).toBeUndefined();
    expect(JSON.stringify(connection)).not.toMatch(/secret|private-user/);
  });
});
