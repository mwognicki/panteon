import { CountriesService } from "@panteon/gateway/app/countries/services/countries.service";
import { CountrySortOrder } from "@panteon/gateway/app/countries/types/country-sort-order.enum";
import { describe, expect, it, vi } from "vitest";

vi.mock("i18n-iso-countries", () => ({
  getAlpha2Codes: () => ({ US: "USA", GQ: "GNQ", PL: "POL" }),
}));

describe("CountriesService", () => {
  const service = new CountriesService();

  it("maps the full country source to alpha-2 objects in ascending order", async () => {
    expect(await service.getAvailableCountries(CountrySortOrder.ASC)).toEqual([
      { iso2: "GQ" },
      { iso2: "PL" },
      { iso2: "US" },
    ]);
  });

  it("returns descending country order when requested", async () => {
    expect(await service.getAvailableCountries(CountrySortOrder.DESC)).toEqual([
      { iso2: "US" },
      { iso2: "PL" },
      { iso2: "GQ" },
    ]);
  });
});
