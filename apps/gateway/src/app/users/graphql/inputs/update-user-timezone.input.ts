import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserTimezoneDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-timezone";
import { IsOptional, IsTimeZone } from "class-validator";

@InputType()
export class UpdateUserTimezoneInput implements IUpdateUserTimezoneDto {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsTimeZone()
  timezone?: string | null;
}
