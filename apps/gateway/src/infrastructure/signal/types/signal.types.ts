import type {
  SignalMaintenanceOutcome,
  SignalSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal/types/signal-diagnostics.enum";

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
  stdin?: string;
}

export type TSignalProcessRunner = (request: ISignalProcessRequest) => Promise<ISignalCliResult>;

export interface ISignalDiagnostics {
  snapshotStatus: SignalSnapshotStatus;
  lastAttemptAt?: Date;
  lastSuccessAt?: Date;
  nextAttemptAt?: Date;
  outcome?: SignalMaintenanceOutcome;
  exitCode?: number;
}

export type TSignalSnapshotReader = (path: string) => Promise<string>;
