import { join } from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SIGNAL_SNAPSHOT_READER } from "@panteon/gateway/infrastructure/signal/signal-snapshot.reader";
import {
  SignalMaintenanceOutcome,
  SignalSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal/types/signal-diagnostics.enum";
import type {
  ISignalDiagnostics,
  TSignalSnapshotReader,
} from "@panteon/gateway/infrastructure/signal/types/signal.types";
import { z } from "zod";

const TIMESTAMP = z.number().int().nonnegative().max(253402300799);
const SNAPSHOT = z.object({
  version: z.literal(1),
  lastAttemptAt: TIMESTAMP.nullable(),
  lastSuccessAt: TIMESTAMP.nullable(),
  nextAttemptAt: TIMESTAMP,
  outcome: z.enum(SignalMaintenanceOutcome).nullable(),
  exitCode: z.number().int().min(0).max(255).nullable(),
});

@Injectable()
export class SignalDiagnosticsService {
  constructor(
    @Inject(signalConfig.KEY) private readonly config: ConfigType<typeof signalConfig>,
    @Inject(SIGNAL_SNAPSHOT_READER) private readonly readSnapshot: TSignalSnapshotReader,
  ) {}

  async getDiagnostics(): Promise<ISignalDiagnostics> {
    let raw: string;
    try {
      raw = await this.readSnapshot(join(this.config.dataDir, ".panteon", "maintenance.json"));
    } catch (error) {
      const isMissing = error instanceof Error && "code" in error && error.code === "ENOENT";
      return {
        snapshotStatus: isMissing ? SignalSnapshotStatus.MISSING : SignalSnapshotStatus.UNREADABLE,
      };
    }
    try {
      const snapshot = SNAPSHOT.parse(JSON.parse(raw));
      return {
        snapshotStatus: SignalSnapshotStatus.AVAILABLE,
        lastAttemptAt: asDate(snapshot.lastAttemptAt),
        lastSuccessAt: asDate(snapshot.lastSuccessAt),
        nextAttemptAt: asDate(snapshot.nextAttemptAt),
        outcome: snapshot.outcome ?? undefined,
        exitCode: snapshot.exitCode ?? undefined,
      };
    } catch {
      return { snapshotStatus: SignalSnapshotStatus.INVALID };
    }
  }
}

function asDate(seconds: number | null): Date | undefined {
  return seconds === null ? undefined : new Date(seconds * 1000);
}
