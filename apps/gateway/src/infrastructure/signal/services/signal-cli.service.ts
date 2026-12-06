import type { OnModuleDestroy } from "@nestjs/common";
import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SIGNAL_PROCESS_RUNNER } from "@panteon/gateway/infrastructure/signal/signal-process.runner";
import type {
  ISignalCliResult,
  TSignalProcessRunner,
} from "@panteon/gateway/infrastructure/signal/types/signal.types";

@Injectable()
export class SignalCliService implements OnModuleDestroy {
  private readonly active = new Map<AbortController, Promise<ISignalCliResult>>();
  private isShuttingDown = false;

  constructor(
    @Inject(signalConfig.KEY) private readonly config: ConfigType<typeof signalConfig>,
    @Inject(SIGNAL_PROCESS_RUNNER) private readonly runProcess: TSignalProcessRunner,
  ) {}

  // Internal adapter only. Application operations own their argument allowlists
  // and sending-preference checks; maintenance deliberately bypasses opt-in.
  async execute(
    args: readonly string[],
    signal?: AbortSignal,
    stdin?: string,
  ): Promise<ISignalCliResult> {
    if (this.isShuttingDown) return { outcome: "cancelled", stdout: "" };
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener("abort", cancel, { once: true });
    if (signal?.aborted) cancel();
    const operation = this.runProcess({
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
}
