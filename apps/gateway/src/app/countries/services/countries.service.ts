import { Injectable } from "@nestjs/common";
import { CountrySortOrder } from "@panteon/gateway/app/countries/types/country-sort-order.enum";
import type { ICountry } from "@panteon/gateway/app/countries/types/country.types";
import { getAlpha2Codes } from "i18n-iso-countries";

@Injectable()
export class CountriesService {
  async getAvailableCountries(order: CountrySortOrder): Promise<ICountry[]> {
    const sorted = Object.keys(getAlpha2Codes()).sort();
    return (order === CountrySortOrder.DESC ? sorted.reverse() : sorted).map((iso2) => ({
      iso2,
    }));
  }
}
