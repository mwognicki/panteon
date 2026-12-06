import type { EntityManager } from "@mikro-orm/postgresql";
import type { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import { describe, expect, it, vi } from "vitest";

function fixture() {
  const settings = { isEnabled: true };
  const findOneOrFail = vi.fn().mockImplementation(async () => settings);
  const entityManager = { fork: () => ({ findOneOrFail }) } as unknown as EntityManager;
  const isCliAvailable = vi.fn().mockResolvedValue(true);
  const executeCliCommand = vi
    .fn()
    .mockResolvedValue({ outcome: "success", stdout: "PRIVATE CLIENT OUTPUT" });
  const service = new SignalAppService(
    entityManager,
    {} as UsersService,
    { isCliAvailable, executeCliCommand } as unknown as SignalAppCliService,
  );
  return { service, settings, findOneOrFail, isCliAvailable, executeCliCommand };
}

const MESSAGE = { recipient: "alice.42", text: "private text\n--message options stay text" };

describe("SignalAppService outbound transport", () => {
  it("blocks disabled or unavailable sending without invoking the client", async () => {
    const { service, settings, isCliAvailable, executeCliCommand } = fixture();
    settings.isEnabled = false;
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "disabled" });
    settings.isEnabled = true;
    isCliAvailable.mockResolvedValue(false);
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "unavailable" });
    expect(executeCliCommand).not.toHaveBeenCalled();
  });

  it("passes one recipient and exact text through stdin without returning client output", async () => {
    const { service, executeCliCommand } = fixture();
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "success", exitCode: undefined });
    expect(executeCliCommand).toHaveBeenCalledWith(
      ["send-sender", "--message-from-stdin", "--username", "alice.42"],
      undefined,
      MESSAGE.text,
    );
  });

  it("checks opt-out again for each new call", async () => {
    const { service, settings, executeCliCommand } = fixture();
    await service.sendMessage(MESSAGE);
    settings.isEnabled = false;
    expect(await service.sendMessage(MESSAGE)).toEqual({ outcome: "disabled" });
    expect(executeCliCommand).toHaveBeenCalledTimes(1);
  });

  it("rejects unsafe recipients and empty or oversized UTF-8 messages", async () => {
    const { service, executeCliCommand } = fixture();
    expect(await service.sendMessage({ ...MESSAGE, recipient: "--note-to-self" })).toEqual({
      outcome: "invalid_recipient",
    });
    for (const text of ["", " \n", "é".repeat(32769)]) {
      expect(await service.sendMessage({ ...MESSAGE, text })).toEqual({
        outcome: "invalid_message",
      });
    }
    expect(executeCliCommand).not.toHaveBeenCalled();
  });

  it("forwards cancellation and refuses a call already cancelled before admission", async () => {
    const { service, findOneOrFail, executeCliCommand } = fixture();
    const controller = new AbortController();
    await service.sendMessage(MESSAGE, controller.signal);
    expect(executeCliCommand).toHaveBeenCalledWith(
      expect.any(Array),
      controller.signal,
      MESSAGE.text,
    );
    controller.abort();
    expect(await service.sendMessage(MESSAGE, controller.signal)).toEqual({ outcome: "cancelled" });
    expect(findOneOrFail).toHaveBeenCalledTimes(1);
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
      const { service, executeCliCommand } = fixture();
      executeCliCommand.mockResolvedValue({
        outcome: "failed",
        exitCode,
        stdout: "PRIVATE CLIENT OUTPUT",
      });
      expect(await service.sendMessage(MESSAGE)).toEqual({ outcome, exitCode });
      expect(executeCliCommand).toHaveBeenCalledOnce();
    },
  );
});
