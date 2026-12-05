import type { INestApplicationContext } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { resetPrimaryPassword } from "@panteon/gateway/reset-primary-password";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@panteon/gateway/main.module", () => ({ MainModule: class {} }));

describe("resetPrimaryPassword", () => {
  const regeneratePrimaryPassword = vi.fn<() => Promise<string>>();
  const close = vi.fn<() => Promise<void>>();
  const app = { close, get: () => ({ regeneratePrimaryPassword }) };

  beforeEach(() => {
    regeneratePrimaryPassword.mockResolvedValue("generated-password");
    close.mockResolvedValue(undefined);
    vi.spyOn(NestFactory, "createApplicationContext").mockResolvedValue(
      app as unknown as INestApplicationContext,
    );
    vi.spyOn(console, "log").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  it("prints the committed password after the application context closes", async () => {
    await resetPrimaryPassword();

    expect(console.log).toHaveBeenCalledWith("New primary user password: generated-password");
    expect(close.mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(console.log).mock.invocationCallOrder[0]!,
    );
  });

  it("closes the application context without printing a password after recovery fails", async () => {
    const error = new Error("Database commit failed");
    regeneratePrimaryPassword.mockRejectedValue(error);

    await expect(resetPrimaryPassword()).rejects.toBe(error);

    expect(close).toHaveBeenCalledOnce();
    expect(console.log).not.toHaveBeenCalled();
  });
});
