import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserLanguageDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { IsBcp47 } from "@panteon/gateway/shared/validation/bcp47.validator";
import { IsOptional } from "class-validator";

@InputType()
export class UpdateUserLanguageInput implements IUpdateUserLanguageDto {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsBcp47()
  browser?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsBcp47()
  preferred?: string;
}
