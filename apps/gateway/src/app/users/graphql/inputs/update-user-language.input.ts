import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserLanguageDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { IsLanguage } from "@panteon/gateway/shared/validation/language.validator";
import { ValidateIf } from "class-validator";

@InputType()
export class UpdateUserLanguageInput implements IUpdateUserLanguageDto {
  @Field(() => String, { nullable: true })
  @ValidateIf((_input: UpdateUserLanguageInput, value: unknown) => value !== undefined)
  @IsLanguage()
  browser?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_input: UpdateUserLanguageInput, value: unknown) => value !== undefined)
  @IsLanguage()
  preference?: string;
}
