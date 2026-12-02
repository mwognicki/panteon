import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserLanguageDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { IsBcp47 } from "@panteon/gateway/shared/validation/bcp47.validator";
import { ValidateIf } from "class-validator";

@InputType()
export class UpdateUserLanguageInput implements IUpdateUserLanguageDto {
  @Field(() => String, { nullable: true })
  @ValidateIf((_input: UpdateUserLanguageInput, value: unknown) => value !== undefined)
  @IsBcp47()
  browser?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_input: UpdateUserLanguageInput, value: unknown) => value !== undefined)
  @IsBcp47()
  preferred?: string;
}
