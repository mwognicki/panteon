import type { ConfigType } from "@nestjs/config";
import type signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalDiagnosticsService } from "@panteon/gateway/infrastructure/signal/services/signal-diagnostics.service";
import { describe, expect, it, vi } from "vitest";

const CONFIG: ConfigType<typeof signalConfig> = {
  cliPath: "/client",
  dataDir: "/data",
  runnerPath: "/runner",
};

describe("SignalDiagnosticsService", () => {
  it("reports the persisted observation without claiming current connectivity", async () => {
    const read = vi.fn().mockResolvedValue(
      JSON.stringify({
        version: 1,
        lastAttemptAt: 2000,
        lastSuccessAt: 1000,
        nextAttemptAt: 2500,
        outcome: "failed",
        exitCode: 3,
        privateText: "must not escape",
      }),
    );
    const diagnostics = await new SignalDiagnosticsService(CONFIG, read).getDiagnostics();
    expect(diagnostics).toEqual({
      snapshotStatus: "available",
      lastAttemptAt: new Date(2000000),
      lastSuccessAt: new Date(1000000),
      nextAttemptAt: new Date(2500000),
      outcome: "failed",
      exitCode: 3,
    });
  });

  it.each(["not json", '{"version":2}', '{"version":1,"lastAttemptAt":-1}'])(
    "degrades safely for corrupt snapshots: %s",
    async (snapshot) => {
      const service = new SignalDiagnosticsService(CONFIG, vi.fn().mockResolvedValue(snapshot));
      expect(await service.getDiagnostics()).toEqual({ snapshotStatus: "invalid" });
    },
  );

  it.each([
    ["ENOENT", "missing"],
    ["EACCES", "unreadable"],
  ])("keeps diagnostics available when reading fails with %s", async (code, status) => {
    const read = vi.fn().mockRejectedValue(Object.assign(new Error("private path"), { code }));
    expect(await new SignalDiagnosticsService(CONFIG, read).getDiagnostics()).toEqual({
      snapshotStatus: status,
    });
  });
});
