import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { ConfigType } from "@nestjs/config";
import type signalAppConfig from "@panteon/gateway/infrastructure/signal-app/config/signal-app.config";
import { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { afterEach, describe, expect, it } from "vitest";

const CONFIG: ConfigType<typeof signalAppConfig> = {
  cliPath: "/client",
  dataDir: "/data",
  runnerPath: "/runner",
};

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(
    directories.splice(0).map((path) => rm(path, { recursive: true, force: true })),
  );
});
async function fixture(snapshot?: string) {
  const dataDir = await mkdtemp(join(tmpdir(), "signal-diagnostics-"));
  directories.push(dataDir);
  await mkdir(join(dataDir, ".panteon"));
  if (snapshot !== undefined) await writeFile(join(dataDir, ".panteon/maintenance.json"), snapshot);
  return new SignalAppCliService({ ...CONFIG, dataDir });
}

describe("SignalAppCliService maintenance diagnostics", () => {
  it("maps the persisted observation without claiming current connectivity or returning private fields", async () => {
    const service = await fixture(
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
    expect(await service.readMaintenanceDiagnostics()).toEqual({
      snapshotStatus: "available",
      lastAttemptAt: new Date(2000000),
      lastSuccessAt: new Date(1000000),
      nextAttemptAt: new Date(2500000),
      maintenanceOutcome: "failed",
      exitCode: 3,
    });
  });
  it.each(["not json", '{"version":2}', '{"version":1,"lastAttemptAt":-1}'])(
    "degrades safely for corrupt snapshots: %s",
    async (snapshot) => {
      expect(await (await fixture(snapshot)).readMaintenanceDiagnostics()).toEqual({
        snapshotStatus: "invalid",
      });
    },
  );
  it("reports missing snapshots without exposing local paths", async () => {
    expect(await (await fixture()).readMaintenanceDiagnostics()).toEqual({
      snapshotStatus: "missing",
    });
  });
  it("bounds reads and reports oversized snapshots as unreadable", async () => {
    expect(await (await fixture(" ".repeat(4097))).readMaintenanceDiagnostics()).toEqual({
      snapshotStatus: "unreadable",
    });
  });
});
