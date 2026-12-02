import { isBcp47 } from "@panteon/gateway/shared/validation/bcp47.validator";
import { describe, expect, it } from "vitest";

describe("isBcp47", () => {
  it.each(["en", "PL", "en-US", "en-PL", "pl_US", "EN_pl"])(
    "accepts valid language and independent region combination %s",
    (value) => {
      expect(isBcp47(value)).toBe(true);
    },
  );

  it.each(["zz", "zz-US", "en-ZZ"])("rejects an unassigned language or region in %s", (value) => {
    expect(isBcp47(value)).toBe(false);
  });

  it.each(["", "eng", "en-123", "en--US", "en_US_extra", "zh-Hans-CN"])(
    "rejects %j outside the two-letter language and optional region format",
    (value) => {
      expect(isBcp47(value)).toBe(false);
    },
  );

  it.each([" en-US", "en-US ", "en\n"])("rejects surrounding whitespace in %j", (value) => {
    expect(isBcp47(value)).toBe(false);
  });

  it.each([
    { value: undefined },
    { value: null },
    { value: 123 },
    { value: {} },
    { value: ["en-US"] },
  ])("rejects non-string input $value", ({ value }) => {
    expect(isBcp47(value)).toBe(false);
  });
});
