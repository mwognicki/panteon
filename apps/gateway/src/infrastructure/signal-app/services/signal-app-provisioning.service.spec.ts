import type { EntityManager } from "@mikro-orm/postgresql";
import { ForbiddenException } from "@nestjs/common";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import type { ISignalAppCliResult } from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { describe, expect, it, vi } from "vitest";

function fixture(result: ISignalAppCliResult = { outcome: "success", stdout: "private output" }) {
  const getById = vi.fn().mockResolvedValue({ isPrimary: true });
  const executeCliCommand = vi.fn().mockResolvedValue(result);
  const service = new SignalAppService(
    {} as EntityManager,
    { getById } as unknown as UsersService,
    { executeCliCommand } as unknown as SignalAppCliService,
  );
  return { service, getById, executeCliCommand };
}

describe("SignalAppService account provisioning", () => {
  it("authorizes before registration or verification can touch account storage", async () => {
    const { service, getById, executeCliCommand } = fixture();
    getById.mockRejectedValue(new ForbiddenException());
    await expect(
      service.registerAccount("user", { phoneNumber: "+12025550123" }),
    ).rejects.toMatchObject({
      status: 403,
    });
    await expect(
      service.verifyAccount("user", { verificationCode: "123456" }),
    ).rejects.toMatchObject({
      status: 403,
    });
    expect(executeCliCommand).not.toHaveBeenCalled();
  });

  it("allows only the registration flags supported by the module", async () => {
    const { service, getById, executeCliCommand } = fixture();
    expect(
      await service.registerAccount("primary", {
        phoneNumber: "+12025550123",
        isVoice: true,
        captchaToken: "--reregister",
      }),
    ).toBe(true);
    expect(getById).toHaveBeenCalledWith("primary");
    expect(executeCliCommand).toHaveBeenCalledWith([
      "register-sender",
      "+12025550123",
      "--voice",
      "--captcha=--reregister",
    ]);
  });

  it("uses the persisted sender for verification and preserves PIN argument boundaries", async () => {
    const { service, executeCliCommand } = fixture();
    expect(
      await service.verifyAccount("primary", {
        verificationCode: "123-456",
        pin: "--value with spaces",
      }),
    ).toBe(true);
    expect(executeCliCommand).toHaveBeenCalledWith([
      "verify-sender",
      "123456",
      "--pin=--value with spaces",
    ]);
  });

  it("rejects malformed CQRS inputs before invoking the wrapper", async () => {
    const { service, executeCliCommand } = fixture();
    await expect(
      service.registerAccount("primary", { phoneNumber: "recipient.123" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.verifyAccount("primary", { verificationCode: "--reregister" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.verifyAccount("primary", { verificationCode: "123456", pin: "\0" }),
    ).rejects.toMatchObject({ status: 400 });
    expect(executeCliCommand).not.toHaveBeenCalled();
  });

  it.each([
    ["busy", 75, 409],
    ["failed", 76, 409],
    ["failed", 77, 409],
    ["failed", 1, 400],
    ["failed", 5, 429],
    ["failed", 6, 400],
    ["timeout", 124, 408],
    ["unavailable", 127, 503],
    ["failed", 3, 503],
  ] as const)("maps %s/%s to safe HTTP %s errors", async (outcome, exitCode, status) => {
    const { service } = fixture({ outcome, exitCode, stdout: "PRIVATE NATIVE OUTPUT" });
    await expect(
      service.registerAccount("primary", { phoneNumber: "+12025550123" }),
    ).rejects.toMatchObject({ status });
    const verification = service.verifyAccount("primary", { verificationCode: "123456" });
    await expect(verification).rejects.toMatchObject({ status });
    await expect(verification).rejects.not.toThrow("PRIVATE NATIVE OUTPUT");
  });
});
