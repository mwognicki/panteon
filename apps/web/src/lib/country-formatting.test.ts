import { createCountryFormatting } from "@panteon/web/lib/country-formatting";
import { afterEach, describe, expect, it, vi } from "vitest";

const DATE = new Date("2026-12-05T00:00:00Z");
afterEach(() => vi.restoreAllMocks());

describe("country formatting", () => {
  it("retains the country rather than losing it through an inferred script subtag", () => {
    expect(createCountryFormatting("US").date(DATE, { timeZone: "UTC" })).toBe("12/5/2026");
    expect(createCountryFormatting("GB").date(DATE, { timeZone: "UTC" })).toBe("05/12/2026");
    expect(createCountryFormatting("CH").number(12345.67)).toBe("12'345.67");
  });

  it("selects Equatorial Guinea's formatting without depending on UI translation availability", () => {
    const formatting = createCountryFormatting("GQ");
    expect(formatting.number(12345.67)).toBe("12.345,67");
    expect(formatting.date(DATE, { timeZone: "UTC" })).toBe("5/12/2026");
  });

  it("uses a supported secondary country language when the primary language has no Intl data", () => {
    expect(createCountryFormatting("AS").date(DATE, { timeZone: "UTC" })).toBe("12/5/2026");
  });

  it("uses explicit international data rather than the host default when country profiles are unavailable", () => {
    vi.spyOn(Intl.NumberFormat, "supportedLocalesOf").mockReturnValue([]);
    const formatting = createCountryFormatting("PL");
    expect(formatting.date(DATE, { timeZone: "UTC" })).toBe("05/12/2026");
    expect(formatting.number(12345.67)).toBe("12,345.67");
  });
});
