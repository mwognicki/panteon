import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserLocalizationDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-localization";
import { UserLanguageInput } from "@panteon/gateway/app/users/graphql/inputs/user-language.input";
import { IsCountryCode } from "@panteon/gateway/shared/validation/country-code.validator";
import { Transform, Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

@InputType()
export class UpdateUserLocalizationInput implements IUpdateUserLocalizationDto {
  @Field(() => UserLanguageInput, {
    nullable: true,
    description: "Language settings. Null clears both browser and preferred language.",
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UserLanguageInput)
  language?: UserLanguageInput;

  @Field(() => String, {
    nullable: true,
    description: "ISO 3166-1 alpha-2 country code. Null clears the stored value.",
  })
  @Transform(({ value }) => (typeof value === "string" ? value.toUpperCase() : value))
  @IsOptional()
  @IsCountryCode()
  country?: string;
}
