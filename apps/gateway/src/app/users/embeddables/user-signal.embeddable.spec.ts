import { Logger } from "@nestjs/common";
import { UserSignalEmbeddable } from "@panteon/gateway/app/users/embeddables/user-signal.embeddable";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("UserSignalEmbeddable", () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [" \t+48123456789\n", "+48123456789"],
    ["  ALIce_123.42  ", "alice_123.42"],
    ["  8C78CD2A-16FF-427D-83DC-1A5E36CE713D  ", "8c78cd2a-16ff-427d-83dc-1a5e36ce713d"],
  ])("trims and normalizes identifier %j", (input, expected) => {
    expect(new UserSignalEmbeddable(input).identifier).toBe(expected);
  });

  it.each([
    ["  HTTPS://SIGNAL.ME/#eu/AbC_dEf-09  ", "https://signal.me/#eu/AbC_dEf-09"],
    [
      "\tHTTPS://SIGNAL.ME/Invite/AbC?Token=XyZ#eu/aBc\n",
      "https://signal.me/Invite/AbC?Token=XyZ#eu/aBc",
    ],
    [" SGNL://SIGNAL.ME/#eu/AbC_dEf-09 ", "sgnl://signal.me/#eu/AbC_dEf-09"],
  ])("normalizes link %j without changing case-sensitive content", (input, expected) => {
    expect(new UserSignalEmbeddable(input).identifier).toBe(expected);
  });
});
