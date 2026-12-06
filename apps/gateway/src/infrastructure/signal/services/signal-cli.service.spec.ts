import type { ConfigType } from "@nestjs/config";
import type signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import type {
  ISignalCliResult,
  ISignalProcessRequest,
} from "@panteon/gateway/infrastructure/signal/types/signal.types";
import { describe, expect, it, vi } from "vitest";

const CONFIG: ConfigType<typeof signalConfig> = {
  cliPath: "/client",
  dataDir: "/data",
  runnerPath: "/runner",
};

describe("SignalCliService", () => {
  it("cancels active work on shutdown, waits for completion, and refuses new work", async () => {
    let finish!: (result: ISignalCliResult) => void;
    let request!: ISignalProcessRequest;
    const run = vi.fn(async (input: ISignalProcessRequest) => {
      request = input;
      return new Promise<ISignalCliResult>((resolve) => {
        finish = resolve;
      });
    });
    const service = new SignalCliService(CONFIG, run);
    const operation = service.execute(["receive"]);
    const stopped = vi.fn();
    const shutdown = service.onModuleDestroy().then(stopped);
    expect(request.signal.aborted).toBe(true);
    expect(stopped).not.toHaveBeenCalled();
    expect(await service.execute(["receive"])).toEqual({
      outcome: "cancelled",
      exitCode: undefined,
      stdout: "",
    });
    expect(run).toHaveBeenCalledTimes(1);
    finish({ outcome: "cancelled", exitCode: undefined, stdout: "" });
    await operation;
    await shutdown;
    expect(stopped).toHaveBeenCalledOnce();
  });
});
