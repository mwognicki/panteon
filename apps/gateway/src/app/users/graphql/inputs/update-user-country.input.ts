import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserCountryDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-country";
import { IsCountryCode } from "@panteon/gateway/shared/validation/country-code.validator";
import { Transform } from "class-transformer";
import { IsOptional } from "class-validator";

@InputType()
export class UpdateUserCountryInput implements IUpdateUserCountryDto {
  @Field(() => String, {
    nullable: true,
    description: "Browser-reported ISO 3166-1 alpha-2 country code. Null clears the stored value.",
  })
  @Transform(({ value }) => (typeof value === "string" ? value.toUpperCase() : value))
  @IsOptional()
  @IsCountryCode()
  browser?: string;

  @Field(() => String, {
    nullable: true,
    description: "Preferred ISO 3166-1 alpha-2 country code. Null clears the stored value.",
  })
  @Transform(({ value }) => (typeof value === "string" ? value.toUpperCase() : value))
  @IsOptional()
  @IsCountryCode()
  preferred?: string;
}
