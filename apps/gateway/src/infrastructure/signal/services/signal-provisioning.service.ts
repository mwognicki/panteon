import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  RequestTimeoutException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import type {
  IRegisterSignalAccount,
  IVerifySignalAccount,
} from "@panteon/gateway/infrastructure/signal/types/signal-provisioning.types";
import type { ISignalCliResult } from "@panteon/gateway/infrastructure/signal/types/signal.types";
import {
  parseSignalRegistration,
  parseSignalVerification,
} from "@panteon/gateway/infrastructure/signal/validation/signal-provisioning.validation";

@Injectable()
export class SignalProvisioningService {
  constructor(
    private readonly signalService: SignalService,
    private readonly cli: SignalCliService,
  ) {}

  async register(actorId: string, input: IRegisterSignalAccount): Promise<true> {
    await this.signalService.assertCanManage(actorId);
    const dto = parseSignalRegistration(input);
    const args = ["register-sender", dto.phoneNumber];
    if (dto.isVoice) args.push("--voice");
    if (dto.captchaToken !== undefined) args.push(`--captcha=${dto.captchaToken}`);
    return this.complete(await this.cli.execute(args), "registration");
  }

  async verify(actorId: string, input: IVerifySignalAccount): Promise<true> {
    await this.signalService.assertCanManage(actorId);
    const dto = parseSignalVerification(input);
    const args = ["verify-sender", dto.verificationCode];
    if (dto.pin !== undefined) args.push(`--pin=${dto.pin}`);
    return this.complete(await this.cli.execute(args), "verification");
  }

  private complete(result: ISignalCliResult, operation: "registration" | "verification"): true {
    if (result.outcome === "success") return true;
    if (result.outcome === "busy") {
      throw new ConflictException("The Signal client is busy. Retry later.");
    }
    if (result.outcome === "timeout" || result.outcome === "cancelled") {
      throw new RequestTimeoutException(
        "Signal provisioning did not finish. Its outcome is unknown; inspect client status before retrying.",
      );
    }
    if (result.exitCode === 76) {
      throw new ConflictException(
        "Signal account storage conflicts with this sender. Existing account data was preserved.",
      );
    }
    if (result.exitCode === 77) {
      throw new ConflictException("Register the Gateway Signal sender before verifying it.");
    }
    if (result.exitCode === 5) {
      throw new HttpException(
        "Signal rate-limited provisioning. Wait before retrying.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (result.exitCode === 6) {
      throw new BadRequestException(
        "Signal rejected the CAPTCHA token. Obtain a fresh token before retrying.",
      );
    }
    if (result.exitCode === 1 || result.exitCode === 64) {
      throw new BadRequestException(
        operation === "registration"
          ? "Signal registration was not completed. Check the phone number and whether CAPTCHA or voice verification is required."
          : "Signal verification was not completed. Check the verification code and registration-lock PIN.",
      );
    }
    // Keep raw stdout/stderr and native errors out of GraphQL responses/logs.
    throw new ServiceUnavailableException("Signal provisioning is unavailable.");
  }
}
