import { constants } from "node:fs";
import { access, stat } from "node:fs/promises";

import { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("node:fs/promises", () => ({ access: vi.fn(), stat: vi.fn() }));

const CLI_PATH = "/usr/local/bin/signal-cli";

function fileInfo(isFile: boolean): Awaited<ReturnType<typeof stat>> {
  return { isFile: () => isFile } as unknown as Awaited<ReturnType<typeof stat>>;
}

describe("probeSignalAppCli", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(stat).mockResolvedValue(fileInfo(true));
    vi.mocked(access).mockResolvedValue(undefined);
  });

  it("treats a missing CLI as unavailable without throwing", async () => {
    vi.mocked(stat).mockRejectedValue(Object.assign(new Error("Missing"), { code: "ENOENT" }));
    expect(
      await new SignalAppCliService({
        cliPath: CLI_PATH,
        dataDir: "/data",
        runnerPath: "/runner",
      }).isCliAvailable(),
    ).toBe(false);
  });

  it("rejects directories as executable clients", async () => {
    vi.mocked(stat).mockResolvedValue(fileInfo(false));
    expect(
      await new SignalAppCliService({
        cliPath: CLI_PATH,
        dataDir: "/data",
        runnerPath: "/runner",
      }).isCliAvailable(),
    ).toBe(false);
    expect(access).not.toHaveBeenCalled();
  });

  it("treats a non-executable file as unavailable", async () => {
    vi.mocked(access).mockRejectedValue(Object.assign(new Error("Denied"), { code: "EACCES" }));
    expect(
      await new SignalAppCliService({
        cliPath: CLI_PATH,
        dataDir: "/data",
        runnerPath: "/runner",
      }).isCliAvailable(),
    ).toBe(false);
  });

  it("checks execution permission for an installed file", async () => {
    expect(
      await new SignalAppCliService({
        cliPath: CLI_PATH,
        dataDir: "/data",
        runnerPath: "/runner",
      }).isCliAvailable(),
    ).toBe(true);
    expect(access).toHaveBeenCalledWith(CLI_PATH, constants.X_OK);
  });
});
