import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserTimezoneDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-timezone";
import { IsTimeZone } from "class-validator";

@InputType()
export class UpdateUserTimezoneInput implements IUpdateUserTimezoneDto {
  @Field()
  @IsTimeZone()
  timezone: string;
}
