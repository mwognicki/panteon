import { Field, ObjectType } from "@nestjs/graphql";
import type { ICountry } from "@panteon/gateway/app/countries/types/country.types";

@ObjectType("Country")
export class CountryObject implements ICountry {
  @Field({ description: "Two-letter ISO 3166-1 alpha-2 country code." })
  iso2: string;
}
