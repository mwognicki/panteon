import { describe, expect, it } from "vitest";

import { isPasswordStrongEnough } from "./password-validation";

describe("isPasswordStrongEnough", () => {
  it.each(["Short1!", "lowercase1!", "UPPERCASE1!", "NoNumbers!", "NoSymbols123", "Letters123😀"])(
    "rejects %s because it misses a Gateway password requirement",
    (value) => {
      expect(isPasswordStrongEnough(value)).toBe(false);
    },
  );

  it.each(["Valid123!", "Valid123£", "Valid123 "])("accepts %s", (value) => {
    expect(isPasswordStrongEnough(value)).toBe(true);
  });
});
