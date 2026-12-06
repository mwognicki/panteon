import type { TSignalCliOutcome } from "@panteon/gateway/infrastructure/signal/types/signal.types";

export interface ISignalMessage {
  recipient: string;
  text: string;
}

export type TSignalSendOutcome =
  | TSignalCliOutcome
  | "disabled"
  | "invalid_recipient"
  | "invalid_message"
  | "account_conflict"
  | "account_not_configured"
  | "untrusted_identity"
  | "rate_limited"
  | "rejected";

export interface ISignalSendResult {
  outcome: TSignalSendOutcome;
  exitCode?: number;
}
