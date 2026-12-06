import { spawn } from "node:child_process";
import { constants } from "node:fs";
import { access, open, stat } from "node:fs/promises";
import { join } from "node:path";

import type { OnModuleDestroy } from "@nestjs/common";
import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import signalAppConfig from "@panteon/gateway/infrastructure/signal-app/config/signal-app.config";
import {
  SignalAppMaintenanceOutcome,
  SignalAppSnapshotStatus,
} from "@panteon/gateway/infrastructure/signal-app/types/signal-app-diagnostics.enum";
import type {
  ISignalAppCliResult,
  ISignalAppProcessRequest,
  TSignalAppCliOutcome,
  ISignalAppDiagnostics,
} from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { z } from "zod";

const TIMESTAMP = z.number().int().nonnegative().max(253402300799);
const SNAPSHOT = z.object({
  version: z.literal(1),
  lastAttemptAt: TIMESTAMP.nullable(),
  lastSuccessAt: TIMESTAMP.nullable(),
  nextAttemptAt: TIMESTAMP,
  outcome: z.enum(SignalAppMaintenanceOutcome).nullable(),
  exitCode: z.number().int().min(0).max(255).nullable(),
});

const MAX_OUTPUT_BYTES = 64 * 1024;

@Injectable()
export class SignalAppCliService implements OnModuleDestroy {
  private readonly active = new Map<AbortController, Promise<ISignalAppCliResult>>();
  private isShuttingDown = false;

  constructor(
    @Inject(signalAppConfig.KEY) private readonly config: ConfigType<typeof signalAppConfig>,
  ) {}

  // Internal adapter only. Application operations own their argument allowlists
  // and sending-preference checks; maintenance deliberately bypasses opt-in.
  async executeCliCommand(
    args: readonly string[],
    signal?: AbortSignal,
    stdin?: string,
  ): Promise<ISignalAppCliResult> {
    if (this.isShuttingDown) return { outcome: "cancelled", stdout: "" };
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener("abort", cancel, { once: true });
    if (signal?.aborted) cancel();
    const operation = this.runCliProcess({
      executable: this.config.runnerPath,
      args,
      env: {
        ...process.env,
        SIGNAL_CLI_PATH: this.config.cliPath,
        SIGNAL_DATA_DIR: this.config.dataDir,
      },
      signal: controller.signal,
      stdin,
    });
    this.active.set(controller, operation);
    try {
      return await operation;
    } finally {
      this.active.delete(controller);
      signal?.removeEventListener("abort", cancel);
    }
  }

  // Cancel before Nest closes HTTP connections, which may await CLI requests.
  async onModuleDestroy(): Promise<void> {
    this.isShuttingDown = true;
    for (const controller of this.active.keys()) controller.abort();
    await Promise.allSettled(this.active.values());
  }
  private async runCliProcess(request: ISignalAppProcessRequest): Promise<ISignalAppCliResult> {
    if (request.signal.aborted) return { outcome: "cancelled", stdout: "" };

    return new Promise<ISignalAppCliResult>((resolve) => {
      const child = spawn(request.executable, [...request.args], {
        env: request.env,
        detached: true,
        stdio: ["pipe", "pipe", "ignore"],
      });
      let output = Buffer.alloc(0);
      let forcedOutcome: TSignalAppCliOutcome | undefined;
      let killTimer: ReturnType<typeof setTimeout> | undefined;
      const killGroup = (signal: NodeJS.Signals) => {
        if (child.pid === undefined) return;
        try {
          process.kill(-child.pid, signal);
        } catch {
          // The group may already have exited; completion still waits for close.
        }
      };
      const stop = (outcome: TSignalAppCliOutcome) => {
        if (forcedOutcome) return;
        forcedOutcome = outcome;
        killGroup("SIGTERM");
        killTimer = setTimeout(() => killGroup("SIGKILL"), 5000);
      };
      const abort = () => stop("cancelled");
      request.signal.addEventListener("abort", abort, { once: true });
      if (request.signal.aborted) abort();
      // The shell owns the 15s lock + 60s execution + 5s kill grace deadlines.
      // This guard covers a broken/misconfigured wrapper as well.
      const deadline = setTimeout(() => stop("timeout"), 85000);
      child.stdout.on("data", (chunk: Buffer) => {
        if (output.length + chunk.length > MAX_OUTPUT_BYTES) stop("output_limit");
        else if (!forcedOutcome) output = Buffer.concat([output, chunk]);
      });
      child.on("error", (error: NodeJS.ErrnoException) => {
        forcedOutcome =
          error.code === "ENOENT" || error.code === "EACCES" ? "unavailable" : "failed";
      });
      child.on("close", (exitCode) => {
        clearTimeout(deadline);
        clearTimeout(killTimer);
        request.signal.removeEventListener("abort", abort);
        const outcome = forcedOutcome ?? classifyExit(exitCode);
        resolve({
          outcome,
          exitCode: exitCode ?? undefined,
          stdout: outcome === "success" ? output.toString("utf8") : "",
        });
      });
      // EPIPE can occur when a rejected/cancelled client exits before consuming
      // input. Treat incomplete input as failure and still await child closure.
      child.stdin.on("error", () => stop("failed"));
      child.stdin.end(request.stdin);
    });
  }

  async isCliAvailable(): Promise<boolean> {
    try {
      const file = await stat(this.config.cliPath);
      if (!file.isFile()) return false;
      await access(this.config.cliPath, constants.X_OK);
      return true;
    } catch {
      return false;
    }
  }

  async readMaintenanceDiagnostics(): Promise<ISignalAppDiagnostics> {
    let raw: string;
    try {
      raw = await this.readMaintenanceSnapshot(
        join(this.config.dataDir, ".panteon", "maintenance.json"),
      );
    } catch (error) {
      const isMissing = error instanceof Error && "code" in error && error.code === "ENOENT";
      return {
        snapshotStatus: isMissing
          ? SignalAppSnapshotStatus.MISSING
          : SignalAppSnapshotStatus.UNREADABLE,
      };
    }
    try {
      const snapshot = SNAPSHOT.parse(JSON.parse(raw));
      return {
        snapshotStatus: SignalAppSnapshotStatus.AVAILABLE,
        lastAttemptAt: asDate(snapshot.lastAttemptAt),
        lastSuccessAt: asDate(snapshot.lastSuccessAt),
        nextAttemptAt: asDate(snapshot.nextAttemptAt),
        maintenanceOutcome: snapshot.outcome ?? undefined,
        exitCode: snapshot.exitCode ?? undefined,
      };
    } catch {
      return { snapshotStatus: SignalAppSnapshotStatus.INVALID };
    }
  }

  private async readMaintenanceSnapshot(path: string): Promise<string> {
    const file = await open(path, "r");
    try {
      const buffer = Buffer.alloc(4097);
      const { bytesRead } = await file.read(buffer);
      if (bytesRead > 4096) throw new Error("Signal diagnostic snapshot exceeds limit");
      return buffer.subarray(0, bytesRead).toString("utf8");
    } finally {
      await file.close();
    }
  }
}

function classifyExit(code: number | null): TSignalAppCliOutcome {
  switch (code) {
    case 0:
      return "success";
    case 75:
      return "busy";
    case 124:
    case 137:
      return "timeout";
    case 126:
    case 127:
      return "unavailable";
    default:
      return "failed";
  }
}

function asDate(seconds: number | null): Date | undefined {
  return seconds === null ? undefined : new Date(seconds * 1000);
}
