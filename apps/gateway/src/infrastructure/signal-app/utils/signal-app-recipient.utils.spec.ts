import { getSignalAppRecipientArgs } from "@panteon/gateway/infrastructure/signal-app/utils/signal-app-recipient.utils";
import { describe, expect, it } from "vitest";

describe("getSignalAppRecipientArgs", () => {
  it.each([
    ["+14155552671", ["--", "+14155552671"]],
    ["8C78CD2A-16FF-427D-83DC-1A5E36CE713D", ["--", "8c78cd2a-16ff-427d-83dc-1a5e36ce713d"]],
    ["Alice_123.456", ["--username", "alice_123.456"]],
    ["https://signal.me/#p/%2B14155552671", ["--", "+14155552671"]],
    ["sgnl://signal.me/#p/+14155552671", ["--", "+14155552671"]],
    ["sgnl://signal.me/#eu/AbC_dEf-09", ["--username", "https://signal.me/#eu/AbC_dEf-09"]],
  ])(
    "maps stored identifier %s without losing link case or allowing CLI options",
    (identifier, args) => {
      expect(getSignalAppRecipientArgs(identifier)).toEqual(args);
    },
  );

  it.each([
    undefined,
    "",
    "--note-to-self",
    "alice.1",
    "https://signal.me/",
    "https://example.com/#p/+14155552671",
    "https://user@signal.me/#eu/AbCd",
    "https://signal.me:8443/#eu/AbCd",
    "https://signal.me/other#eu/AbCd",
    "http://signal.me/#eu/AbCd",
    "https://signal.me/#p/%00",
    "https://signal.me/#eu/--flag with spaces",
  ])("rejects unroutable or unsafe identifier %j", (identifier) => {
    expect(getSignalAppRecipientArgs(identifier)).toBeUndefined();
  });
});
