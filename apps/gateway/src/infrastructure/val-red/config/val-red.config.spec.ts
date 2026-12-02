import { Logger } from "@nestjs/common";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CONNECTION_ENV = {
  QUEUE_DATABASE: "0",
  QUEUE_HOST: "queue",
  QUEUE_PASSWORD: "test-password",
  QUEUE_PORT: "6379",
  QUEUE_TLS: "false",
  QUEUE_USERNAME: "default",
};

describe("ValRed configuration status", () => {
  beforeEach(() => {
    for (const key of Object.keys(CONNECTION_ENV)) vi.stubEnv(key, undefined);
    vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("keeps an absent backend optional", () => {
    expect(valRedConfig()).toEqual({ status: "unconfigured" });
  });

  it("keeps empty deployment placeholders optional", () => {
    for (const key of Object.keys(CONNECTION_ENV)) vi.stubEnv(key, "");

    expect(valRedConfig()).toEqual({ status: "unconfigured" });
  });

  it("marks partial configuration invalid without throwing at startup", () => {
    vi.stubEnv("QUEUE_PASSWORD", CONNECTION_ENV.QUEUE_PASSWORD);

    expect(valRedConfig()).toEqual({ status: "invalid" });
  });

  it("marks malformed configuration invalid without exposing credentials", () => {
    for (const [key, value] of Object.entries(CONNECTION_ENV)) vi.stubEnv(key, value);
    vi.stubEnv("QUEUE_PORT", "invalid");

    expect(valRedConfig()).toEqual({ status: "invalid" });
    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      "ValRed connectivity disabled: missing or invalid QUEUE_PORT",
    );
  });

  it("preserves valid configuration for connectivity checks", () => {
    for (const [key, value] of Object.entries(CONNECTION_ENV)) vi.stubEnv(key, value);

    expect(valRedConfig()).toEqual({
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
  });
});
