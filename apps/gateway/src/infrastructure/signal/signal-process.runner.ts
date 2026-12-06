import { spawn } from "node:child_process";

import type {
  ISignalCliResult,
  ISignalProcessRequest,
  TSignalCliOutcome,
  TSignalProcessRunner,
} from "@panteon/gateway/infrastructure/signal/types/signal.types";

export const SIGNAL_PROCESS_RUNNER = Symbol("SIGNAL_PROCESS_RUNNER");
const MAX_OUTPUT_BYTES = 64 * 1024;

// shell:false and an argument array keep account identifiers and message text
// out of shell interpolation. Only safe outcomes leave this boundary on errors.
export const runSignalProcess: TSignalProcessRunner = async (request: ISignalProcessRequest) => {
  if (request.signal.aborted) return { outcome: "cancelled", stdout: "" };

  return new Promise<ISignalCliResult>((resolve) => {
    const child = spawn(request.executable, [...request.args], {
      env: request.env,
      detached: true,
      stdio: ["pipe", "pipe", "ignore"],
    });
    let output = Buffer.alloc(0);
    let forcedOutcome: TSignalCliOutcome | undefined;
    let killTimer: ReturnType<typeof setTimeout> | undefined;
    const killGroup = (signal: NodeJS.Signals) => {
      if (child.pid === undefined) return;
      try {
        process.kill(-child.pid, signal);
      } catch {
        // The group may already have exited; completion still waits for close.
      }
    };
    const stop = (outcome: TSignalCliOutcome) => {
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
      forcedOutcome = error.code === "ENOENT" || error.code === "EACCES" ? "unavailable" : "failed";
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
};

function classifyExit(code: number | null): TSignalCliOutcome {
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
