import { EntityManager } from "@mikro-orm/postgresql";
import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  ForbiddenException,
  Injectable,
  RequestTimeoutException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import {
  SIGNAL_APP_SETTINGS_ID,
  SignalAppSettingsEntity,
} from "@panteon/gateway/infrastructure/signal-app/entities/signal-app-settings.entity";
import { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import type {
  ISignalAppCliResult,
  ISignalAppStatus,
  ISignalAppMessage,
  ISignalAppSendResult,
  IRegisterSignalAppAccount,
  IVerifySignalAppAccount,
} from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { getSignalAppRecipientArgs } from "@panteon/gateway/infrastructure/signal-app/utils/signal-app-recipient.utils";
import {
  SIGNAL_APP_REGISTRATION,
  SIGNAL_APP_VERIFICATION,
  validateSignalAppAccountInput,
} from "@panteon/gateway/infrastructure/signal-app/validation/validate-signal-app-account-input.validation";

const MAX_MESSAGE_BYTES = 64 * 1024;

@Injectable()
export class SignalAppService {
  constructor(
    private readonly entityManager: EntityManager,
    private readonly usersService: UsersService,
    private readonly signalAppCliService: SignalAppCliService,
  ) {}

  async getStatus(): Promise<ISignalAppStatus> {
    const settings = await this.getSettings();
    return {
      isEnabled: settings.isEnabled,
      isCliAvailable: await this.signalAppCliService.isCliAvailable(),
      ...(await this.signalAppCliService.readMaintenanceDiagnostics()),
    };
  }

  private async getSettings(): Promise<SignalAppSettingsEntity> {
    // Use a fresh identity map while retaining the request's unit-of-work
    // connection. Outside a transaction this reads the committed preference.
    return this.entityManager
      .fork({ keepTransactionContext: true })
      .findOneOrFail(SignalAppSettingsEntity, SIGNAL_APP_SETTINGS_ID);
  }

  async assertCanManageSignalApp(actorId: string): Promise<void> {
    const actor = await this.usersService.getById(actorId);
    if (!actor.isPrimary) {
      throw new ForbiddenException(
        "Only the primary user can manage Gateway Signal settings and accounts.",
      );
    }
  }

  async setSendingEnabled(actorId: string, isEnabled: boolean): Promise<true> {
    await this.assertCanManageSignalApp(actorId);
    const settings = await this.entityManager.findOneOrFail(
      SignalAppSettingsEntity,
      SIGNAL_APP_SETTINGS_ID,
      { refresh: true },
    );
    settings.isEnabled = isEnabled;
    return true;
  }

  async registerAccount(actorId: string, input: IRegisterSignalAppAccount): Promise<true> {
    await this.assertCanManageSignalApp(actorId);
    const dto = validateSignalAppAccountInput(SIGNAL_APP_REGISTRATION, input);
    const args = ["register-sender", dto.phoneNumber];
    if (dto.isVoice) args.push("--voice");
    if (dto.captchaToken !== undefined) args.push(`--captcha=${dto.captchaToken}`);
    return this.assertAccountProvisioningSucceeded(
      await this.signalAppCliService.executeCliCommand(args),
      "registration",
    );
  }

  async verifyAccount(actorId: string, input: IVerifySignalAppAccount): Promise<true> {
    await this.assertCanManageSignalApp(actorId);
    const dto = validateSignalAppAccountInput(SIGNAL_APP_VERIFICATION, input);
    const args = ["verify-sender", dto.verificationCode];
    if (dto.pin !== undefined) args.push(`--pin=${dto.pin}`);
    return this.assertAccountProvisioningSucceeded(
      await this.signalAppCliService.executeCliCommand(args),
      "verification",
    );
  }

  private assertAccountProvisioningSucceeded(
    result: ISignalAppCliResult,
    operation: "registration" | "verification",
  ): true {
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

  async sendMessage(
    message: ISignalAppMessage,
    signal?: AbortSignal,
  ): Promise<ISignalAppSendResult> {
    if (signal?.aborted) return { outcome: "cancelled" };
    const settings = await this.getSettings();
    if (!settings.isEnabled) return { outcome: "disabled" };
    if (!(await this.signalAppCliService.isCliAvailable())) return { outcome: "unavailable" };
    const recipient = getSignalAppRecipientArgs(message.recipient);
    if (!recipient) return { outcome: "invalid_recipient" };
    if (
      typeof message.text !== "string" ||
      !message.text.trim() ||
      Buffer.byteLength(message.text, "utf8") > MAX_MESSAGE_BYTES
    ) {
      return { outcome: "invalid_message" };
    }
    // No queue, retries, or content logging. CLI success means command acceptance,
    // not recipient delivery; timeout/cancellation can have an uncertain outcome.
    const result = await this.signalAppCliService.executeCliCommand(
      ["send-sender", "--message-from-stdin", ...recipient],
      signal,
      message.text,
    );
    if (result.outcome === "failed") {
      switch (result.exitCode) {
        case 76:
          return { outcome: "account_conflict", exitCode: result.exitCode };
        case 77:
          return { outcome: "account_not_configured", exitCode: result.exitCode };
        case 4:
          return { outcome: "untrusted_identity", exitCode: result.exitCode };
        case 5:
          return { outcome: "rate_limited", exitCode: result.exitCode };
        case 1:
        case 6:
        case 64:
          return { outcome: "rejected", exitCode: result.exitCode };
      }
    }
    return { outcome: result.outcome, exitCode: result.exitCode };
  }
}
