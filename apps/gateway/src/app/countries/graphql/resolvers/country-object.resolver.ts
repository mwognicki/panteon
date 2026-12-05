import { QueryBus } from "@nestjs/cqrs";
import { Args, Query, Resolver } from "@nestjs/graphql";
import { GetAvailableCountries } from "@panteon/gateway/app/countries/cqrs/queries/get-available-countries";
import { GetAvailableCountriesInput } from "@panteon/gateway/app/countries/graphql/inputs/get-available-countries.input";
import { CountryObject } from "@panteon/gateway/app/countries/graphql/objects/country.object";

@Resolver(() => CountryObject)
export class CountryObjectResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => [CountryObject], { description: "Available countries." })
  async availableCountries(
    @Args("getAvailableCountriesInput", {
      type: () => GetAvailableCountriesInput,
      nullable: true,
    })
    dto?: GetAvailableCountriesInput,
  ): Promise<CountryObject[]> {
    return this.queryBus.execute(new GetAvailableCountries(dto ?? {}));
  }
}
