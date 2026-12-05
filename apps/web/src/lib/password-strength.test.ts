import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPasswordStrength } from "./password-strength";

const estimate = vi.hoisted(() => ({ score: 4 }));
vi.mock("zxcvbn", () => ({ default: () => ({ score: estimate.score }) }));

beforeEach(() => {
  estimate.score = 4;
});

describe("getPasswordStrength", () => {
  it.each([
    "lengthy lowercase password 123!",
    "LengthyPasswordWithoutNumbers!",
    "LengthyPasswordWithoutSymbols123",
  ])("does not turn green for a highly scored password that misses requirements: %s", (value) => {
    expect(getPasswordStrength(value)).toEqual({
      score: 4,
      color: "yellow",
      isValid: false,
      percentage: 75,
    });
  });

  it("turns green when the score is high and all requirements are met", () => {
    expect(getPasswordStrength("LengthyValidPassword123!")).toEqual({
      score: 4,
      color: "green",
      isValid: true,
      percentage: 100,
    });
  });

  it("keeps a valid but moderately scored password yellow", () => {
    estimate.score = 2;
    expect(getPasswordStrength("Valid123!")).toEqual({
      score: 2,
      color: "yellow",
      isValid: true,
      percentage: 50,
    });
  });
});
