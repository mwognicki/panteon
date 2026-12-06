import type {
  SignalAppMaintenanceOutcome,
  SignalAppSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal-app/types/signal-app-diagnostics.enum";

export interface ISignalAppStatus extends ISignalAppDiagnostics {
  isEnabled: boolean;
  isCliAvailable: boolean;
}

export type TSignalAppCliOutcome =
  "success" | "busy" | "unavailable" | "timeout" | "cancelled" | "output_limit" | "failed";

export interface ISignalAppCliResult {
  outcome: TSignalAppCliOutcome;
  exitCode?: number;
  stdout: string;
}

export interface ISignalAppProcessRequest {
  executable: string;
  args: readonly string[];
  env: NodeJS.ProcessEnv;
  signal: AbortSignal;
  stdin?: string;
}

export interface ISignalAppDiagnostics {
  snapshotStatus: SignalAppSnapshotStatus;
  lastAttemptAt?: Date;
  lastSuccessAt?: Date;
  nextAttemptAt?: Date;
  maintenanceOutcome?: SignalAppMaintenanceOutcome;
  exitCode?: number;
}

export interface IRegisterSignalAppAccount {
  phoneNumber: string;
  isVoice?: boolean;
  captchaToken?: string;
}

export interface IVerifySignalAppAccount {
  verificationCode: string;
  pin?: string;
}

export interface ISignalAppMessage {
  recipient: string;
  text: string;
}

export type TSignalAppSendOutcome =
  | TSignalAppCliOutcome
  | "disabled"
  | "invalid_recipient"
  | "invalid_message"
  | "account_conflict"
  | "account_not_configured"
  | "untrusted_identity"
  | "rate_limited"
  | "rejected";

export interface ISignalAppSendResult {
  outcome: TSignalAppSendOutcome;
  exitCode?: number;
}
