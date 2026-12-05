import { normalizeCountryCode } from "@panteon/gateway/shared/utils/country-code.utils";
import { describe, expect, it } from "vitest";

describe("normalizeCountryCode", () => {
  it.each([
    ["gq", "GQ"],
    ["Pl", "PL"],
    ["US", "US"],
  ])("normalizes valid alpha-2 code %s to %s", (value, expected) => {
    expect(normalizeCountryCode(value)).toBe(expected);
  });

  it.each([
    { value: "GNQ" },
    { value: "226" },
    { value: 226 },
    { value: "ZZ" },
    { value: " GQ" },
    { value: "GQ " },
    { value: "GQ\n" },
    { value: "en-GQ" },
    { value: "" },
    { value: null },
    { value: undefined },
    { value: ["GQ"] },
  ])("rejects $value outside the assigned alpha-2 code contract", ({ value }) => {
    expect(normalizeCountryCode(value)).toBeUndefined();
  });
});
