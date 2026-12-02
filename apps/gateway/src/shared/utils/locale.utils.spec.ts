import { joinLocale, splitLocale } from "@panteon/gateway/shared/utils/locale.utils";
import { describe, expect, it } from "vitest";

describe("splitLocale", () => {
  it.each(["en-US", "en_US"])("splits %s into language and region", (locale) => {
    expect(splitLocale(locale)).toEqual({ lang: "en", region: "US" });
  });

  it("preserves casing so normalization stays with joining", () => {
    expect(splitLocale("EN-pl")).toEqual({ lang: "EN", region: "pl" });
  });

  it("leaves the region absent for a language-only value", () => {
    expect(splitLocale("pl")).toEqual({ lang: "pl", region: undefined });
  });

  it.each([undefined, ""])("treats missing or empty input %j as absent", (locale) => {
    expect(splitLocale(locale)).toEqual({ lang: undefined, region: undefined });
  });
});

describe("joinLocale", () => {
  it("combines the independent language and region with canonical casing", () => {
    expect(joinLocale("EN", "pl")).toBe("en-PL");
  });
});
