export enum SignalSnapshotStatus {
  AVAILABLE = "available",
  MISSING = "missing",
  INVALID = "invalid",
  UNREADABLE = "unreadable",
}

export enum SignalMaintenanceOutcome {
  SUCCESS = "success",
  ACCOUNT_NOT_READY = "account_not_ready",
  BUSY = "busy",
  TIMEOUT = "timeout",
  UNAVAILABLE = "unavailable",
  FAILED = "failed",
}
