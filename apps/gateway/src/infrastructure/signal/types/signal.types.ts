export interface ISignalStatus {
  isEnabled: boolean;
  isCliAvailable: boolean;
}

export type TSignalCliProbe = (path: string) => Promise<boolean>;

export type TSignalCliOutcome =
  "success" | "busy" | "unavailable" | "timeout" | "cancelled" | "output_limit" | "failed";

export interface ISignalCliResult {
  outcome: TSignalCliOutcome;
  exitCode?: number;
  stdout: string;
}

export interface ISignalProcessRequest {
  executable: string;
  args: readonly string[];
  env: NodeJS.ProcessEnv;
  signal: AbortSignal;
}

export type TSignalProcessRunner = (request: ISignalProcessRequest) => Promise<ISignalCliResult>;

export type TSignalMaintenanceOutcome =
  "success" | "account_not_ready" | "busy" | "timeout" | "unavailable" | "failed";

export interface ISignalDiagnostics {
  snapshotStatus: "available" | "missing" | "invalid" | "unreadable";
  lastAttemptAt?: Date;
  lastSuccessAt?: Date;
  nextAttemptAt?: Date;
  outcome?: TSignalMaintenanceOutcome;
  exitCode?: number;
}

export type TSignalSnapshotReader = (path: string) => Promise<string>;
