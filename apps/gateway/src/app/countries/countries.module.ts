import { Module } from "@nestjs/common";
import { GetAvailableCountriesHandler } from "@panteon/gateway/app/countries/cqrs/queries/get-available-countries";
import { CountryObjectResolver } from "@panteon/gateway/app/countries/graphql/resolvers/country-object.resolver";
import { CountriesService } from "@panteon/gateway/app/countries/services/countries.service";

@Module({
  providers: [CountriesService, GetAvailableCountriesHandler, CountryObjectResolver],
  exports: [CountriesService],
})
export class CountriesModule {}
