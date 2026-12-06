import { ForbiddenException } from "@nestjs/common";
import { SignalProvisioningService } from "@panteon/gateway/infrastructure/signal/services/signal-provisioning.service";
import type { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import type { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import type { ISignalCliResult } from "@panteon/gateway/infrastructure/signal/types/signal.types";
import { describe, expect, it, vi } from "vitest";

function fixture(result: ISignalCliResult = { outcome: "success", stdout: "private output" }) {
  const assertCanManage = vi.fn().mockResolvedValue(undefined);
  const execute = vi.fn().mockResolvedValue(result);
  const service = new SignalProvisioningService(
    { assertCanManage } as unknown as SignalService,
    { execute } as unknown as SignalCliService,
  );
  return { service, assertCanManage, execute };
}

describe("SignalProvisioningService", () => {
  it("authorizes before registration or verification can touch account storage", async () => {
    const { service, assertCanManage, execute } = fixture();
    assertCanManage.mockRejectedValue(new ForbiddenException());
    await expect(service.register("user", { phoneNumber: "+12025550123" })).rejects.toMatchObject({
      status: 403,
    });
    await expect(service.verify("user", { verificationCode: "123456" })).rejects.toMatchObject({
      status: 403,
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it("allows only the registration flags supported by the module", async () => {
    const { service, assertCanManage, execute } = fixture();
    expect(
      await service.register("primary", {
        phoneNumber: "+12025550123",
        isVoice: true,
        captchaToken: "--reregister",
      }),
    ).toBe(true);
    expect(assertCanManage).toHaveBeenCalledWith("primary");
    expect(execute).toHaveBeenCalledWith([
      "register-sender",
      "+12025550123",
      "--voice",
      "--captcha=--reregister",
    ]);
  });

  it("uses the persisted sender for verification and preserves PIN argument boundaries", async () => {
    const { service, execute } = fixture();
    expect(
      await service.verify("primary", { verificationCode: "123-456", pin: "--value with spaces" }),
    ).toBe(true);
    expect(execute).toHaveBeenCalledWith(["verify-sender", "123456", "--pin=--value with spaces"]);
  });

  it("rejects malformed CQRS inputs before invoking the wrapper", async () => {
    const { service, execute } = fixture();
    await expect(
      service.register("primary", { phoneNumber: "recipient.123" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.verify("primary", { verificationCode: "--reregister" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.verify("primary", { verificationCode: "123456", pin: "\0" }),
    ).rejects.toMatchObject({ status: 400 });
    expect(execute).not.toHaveBeenCalled();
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
      service.register("primary", { phoneNumber: "+12025550123" }),
    ).rejects.toMatchObject({ status });
    const verification = service.verify("primary", { verificationCode: "123456" });
    await expect(verification).rejects.toMatchObject({ status });
    await expect(verification).rejects.not.toThrow("PRIVATE NATIVE OUTPUT");
  });
});
