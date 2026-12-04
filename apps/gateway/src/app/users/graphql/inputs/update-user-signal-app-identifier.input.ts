import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserSignalAppIdentifierDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-signal-app-identifier";
import { IsOptional, IsString } from "class-validator";

@InputType()
export class UpdateUserSignalAppIdentifierInput implements IUpdateUserSignalAppIdentifierDto {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  signalAppIdentifier?: string | null;
}
