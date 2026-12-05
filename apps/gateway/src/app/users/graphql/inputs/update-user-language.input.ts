import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserLanguageDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { Transform } from "class-transformer";
import { IsISO6391, IsOptional } from "class-validator";

@InputType()
export class UpdateUserLanguageInput implements IUpdateUserLanguageDto {
  @Field(() => String, {
    nullable: true,
    description: "Browser-reported ISO 639-1 language code. Null clears the stored value.",
  })
  @Transform(({ value }) => (typeof value === "string" ? value.toLowerCase() : value))
  @IsOptional()
  @IsISO6391()
  browser?: string;

  @Field(() => String, {
    nullable: true,
    description: "Preferred ISO 639-1 language code. Null clears the stored value.",
  })
  @Transform(({ value }) => (typeof value === "string" ? value.toLowerCase() : value))
  @IsOptional()
  @IsISO6391()
  preferred?: string;
}
