export enum SignalAppSnapshotStatus {
  AVAILABLE = "available",
  MISSING = "missing",
  INVALID = "invalid",
  UNREADABLE = "unreadable",
}

export enum SignalAppMaintenanceOutcome {
  SUCCESS = "success",
  ACCOUNT_NOT_READY = "account_not_ready",
  BUSY = "busy",
  TIMEOUT = "timeout",
  UNAVAILABLE = "unavailable",
  FAILED = "failed",
}
