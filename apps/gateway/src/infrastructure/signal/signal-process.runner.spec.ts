import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";

import { runSignalProcess } from "@panteon/gateway/infrastructure/signal/signal-process.runner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("node:child_process", () => ({ spawn: vi.fn() }));

describe("runSignalProcess", () => {
  let child: EventEmitter & {
    pid: number;
    stdout: EventEmitter;
    stdin: EventEmitter & { end: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    child = Object.assign(new EventEmitter(), {
      pid: 12345,
      stdout: new EventEmitter(),
      stdin: Object.assign(new EventEmitter(), { end: vi.fn() }),
    });
    vi.mocked(spawn).mockReturnValue(child as unknown as ReturnType<typeof spawn>);
    vi.spyOn(process, "kill").mockReturnValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("writes text to stdin instead of exposing it as a CLI argument", async () => {
    const text = "private text\n--reregister";
    const result = runSignalProcess({
      executable: "/runner",
      args: ["send-sender"],
      env: {},
      signal: new AbortController().signal,
      stdin: text,
    });
    expect(child.stdin.end).toHaveBeenCalledWith(text);
    expect(spawn).toHaveBeenCalledWith(
      "/runner",
      ["send-sender"],
      expect.objectContaining({ stdio: ["pipe", "pipe", "ignore"] }),
    );
    child.emit("close", 0);
    expect((await result).outcome).toBe("success");
  });

  it("fails safely if the client closes stdin before the full message can be written", async () => {
    const result = runSignalProcess({
      executable: "/runner",
      args: ["send-sender"],
      env: {},
      signal: new AbortController().signal,
      stdin: "text",
    });
    child.stdin.emit("error", Object.assign(new Error("pipe closed"), { code: "EPIPE" }));
    child.emit("close", 0);
    expect(await result).toEqual({ outcome: "failed", exitCode: 0, stdout: "" });
  });

  it("kills the entire group on cancellation and waits for close before resolving", async () => {
    const controller = new AbortController();
    const completed = vi.fn();
    const result = runSignalProcess({
      executable: "/runner",
      args: [],
      env: {},
      signal: controller.signal,
    });
    void result.then(completed);
    controller.abort();
    expect(process.kill).toHaveBeenCalledWith(-12345, "SIGTERM");
    await vi.advanceTimersByTimeAsync(5000);
    expect(process.kill).toHaveBeenCalledWith(-12345, "SIGKILL");
    expect(completed).not.toHaveBeenCalled();
    child.emit("close", null);
    expect(await result).toEqual({ outcome: "cancelled", exitCode: undefined, stdout: "" });
  });

  it("bounds captured output and discards partial content on failure", async () => {
    const result = runSignalProcess({
      executable: "/runner",
      args: [],
      env: {},
      signal: new AbortController().signal,
    });
    child.stdout.emit("data", Buffer.alloc(65537));
    child.emit("close", null);
    expect(process.kill).toHaveBeenCalledWith(-12345, "SIGTERM");
    expect(await result).toEqual({ outcome: "output_limit", exitCode: undefined, stdout: "" });
  });

  it.each([
    [75, "busy"],
    [124, "timeout"],
    [137, "timeout"],
    [127, "unavailable"],
    [3, "failed"],
  ])("maps wrapper exit %s to %s without returning command output", async (code, outcome) => {
    const result = runSignalProcess({
      executable: "/runner",
      args: [],
      env: {},
      signal: new AbortController().signal,
    });
    child.stdout.emit("data", Buffer.from("private command output"));
    child.emit("close", code);
    expect(await result).toEqual({ outcome, exitCode: code, stdout: "" });
  });

  it("retains argument boundaries and bounds a wrapper that fails to enforce its deadline", async () => {
    const args = ["send", "--message", "$(private text); spaces"];
    const result = runSignalProcess({
      executable: "/runner",
      args,
      env: {},
      signal: new AbortController().signal,
    });
    expect(spawn).toHaveBeenCalledWith(
      "/runner",
      args,
      expect.objectContaining({ detached: true }),
    );
    await vi.advanceTimersByTimeAsync(85000);
    child.emit("close", null);
    expect(await result).toEqual({ outcome: "timeout", exitCode: undefined, stdout: "" });
  });
});
