import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { CountriesService } from "@panteon/gateway/app/countries/services/countries.service";
import { CountrySortOrder } from "@panteon/gateway/app/countries/types/country-sort-order.enum";
import type { ICountry } from "@panteon/gateway/app/countries/types/country.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";

export interface IGetAvailableCountriesDto {
  order?: CountrySortOrder;
}

export class GetAvailableCountries extends Operation<IGetAvailableCountriesDto> {}

@QueryHandler(GetAvailableCountries)
export class GetAvailableCountriesHandler implements IQueryHandler<
  GetAvailableCountries,
  ICountry[]
> {
  constructor(private readonly countriesService: CountriesService) {}

  async execute({ dto }: GetAvailableCountries): Promise<ICountry[]> {
    return this.countriesService.getAvailableCountries(dto.order ?? CountrySortOrder.ASC);
  }
}
