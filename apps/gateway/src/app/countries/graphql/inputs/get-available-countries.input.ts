import { Field, InputType, registerEnumType } from "@nestjs/graphql";
import type { IGetAvailableCountriesDto } from "@panteon/gateway/app/countries/cqrs/queries/get-available-countries";
import { CountrySortOrder } from "@panteon/gateway/app/countries/types/country-sort-order.enum";
import { IsEnum, IsOptional } from "class-validator";

registerEnumType(CountrySortOrder, {
  name: "CountrySortOrder",
  description: "Ascending or descending sort direction.",
});

@InputType()
export class GetAvailableCountriesInput implements IGetAvailableCountriesDto {
  @Field(() => CountrySortOrder, { nullable: true })
  @IsOptional()
  @IsEnum(CountrySortOrder)
  order?: CountrySortOrder;
}
