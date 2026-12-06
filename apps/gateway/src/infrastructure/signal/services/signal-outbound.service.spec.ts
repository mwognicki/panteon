import type { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import { SignalOutboundService } from "@panteon/gateway/infrastructure/signal/services/signal-outbound.service";
import type { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { describe, expect, it, vi } from "vitest";

function fixture() {
  const getStatus = vi.fn().mockResolvedValue({ isEnabled: true, isCliAvailable: true });
  const execute = vi
    .fn()
    .mockResolvedValue({ outcome: "success", stdout: "PRIVATE CLIENT OUTPUT" });
  const service = new SignalOutboundService(
    { getStatus } as unknown as SignalService,
    { execute } as unknown as SignalCliService,
  );
  return { service, getStatus, execute };
}

const MESSAGE = { recipient: "alice.42", text: "private text\n--message options stay text" };

describe("SignalOutboundService", () => {
  it("blocks disabled or unavailable sending without invoking the client", async () => {
    const { service, getStatus, execute } = fixture();
    getStatus.mockResolvedValueOnce({ isEnabled: false, isCliAvailable: true });
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "disabled" });
    getStatus.mockResolvedValueOnce({ isEnabled: true, isCliAvailable: false });
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "unavailable" });
    expect(execute).not.toHaveBeenCalled();
  });

  it("passes one recipient and exact text through stdin without returning client output", async () => {
    const { service, execute } = fixture();
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "success", exitCode: undefined });
    expect(execute).toHaveBeenCalledWith(
      ["send-sender", "--message-from-stdin", "--username", "alice.42"],
      undefined,
      MESSAGE.text,
    );
  });

  it("checks opt-out again for each new call", async () => {
    const { service, getStatus, execute } = fixture();
    await service.sendMessage(MESSAGE);
    getStatus.mockResolvedValue({ isEnabled: false, isCliAvailable: true });
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "disabled" });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("rejects unsafe recipients and empty or oversized UTF-8 messages", async () => {
    const { service, execute } = fixture();
    expect(await service.sendMessage({ ...MESSAGE, recipient: "--note-to-self" })).toEqual({
      outcome: "invalid_recipient",
    });
    for (const text of ["", " \n", "é".repeat(32769)]) {
      expect(await service.sendMessage({ ...MESSAGE, text })).toEqual({
        outcome: "invalid_message",
      });
    }
    expect(execute).not.toHaveBeenCalled();
  });

  it("forwards cancellation and refuses a call already cancelled before admission", async () => {
    const { service, getStatus, execute } = fixture();
    const controller = new AbortController();
    await service.sendMessage(MESSAGE, controller.signal);
    expect(execute).toHaveBeenCalledWith(expect.any(Array), controller.signal, MESSAGE.text);
    controller.abort();
    expect(await service.sendMessage(MESSAGE, controller.signal)).toEqual({ outcome: "cancelled" });
    expect(getStatus).toHaveBeenCalledTimes(1);
  });

  it.each([
    [76, "account_conflict"],
    [77, "account_not_configured"],
    [4, "untrusted_identity"],
    [5, "rate_limited"],
    [1, "rejected"],
    [3, "failed"],
  ])(
    "maps exit %s to %s without automatic retries or trusting new keys",
    async (exitCode, outcome) => {
      const { service, execute } = fixture();
      execute.mockResolvedValue({ outcome: "failed", exitCode, stdout: "PRIVATE CLIENT OUTPUT" });
      expect(await service.sendMessage(MESSAGE)).toEqual({ outcome, exitCode });
      expect(execute).toHaveBeenCalledOnce();
    },
  );
});
