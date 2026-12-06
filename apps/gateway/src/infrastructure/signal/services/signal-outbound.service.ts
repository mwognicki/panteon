import { Injectable } from "@nestjs/common";
import { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { getSignalRecipientArgs } from "@panteon/gateway/infrastructure/signal/signal-recipient.utils";
import type {
  ISignalMessage,
  ISignalSendResult,
} from "@panteon/gateway/infrastructure/signal/types/signal-outbound.types";

const MAX_MESSAGE_BYTES = 64 * 1024;

@Injectable()
export class SignalOutboundService {
  constructor(
    private readonly signalService: SignalService,
    private readonly cli: SignalCliService,
  ) {}

  async sendMessage(message: ISignalMessage, signal?: AbortSignal): Promise<ISignalSendResult> {
    if (signal?.aborted) return { outcome: "cancelled" };
    const status = await this.signalService.getStatus();
    if (!status.isEnabled) return { outcome: "disabled" };
    if (!status.isCliAvailable) return { outcome: "unavailable" };
    const recipient = getSignalRecipientArgs(message.recipient);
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
    const result = await this.cli.execute(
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
