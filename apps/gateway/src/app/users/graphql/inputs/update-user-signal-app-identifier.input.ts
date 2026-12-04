import { Field, InputType } from "@nestjs/graphql";
import type { IUpdateUserSignalAppIdentifierDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-signal-app-identifier";
import { IsSignalAppIdentifier } from "@panteon/gateway/app/users/validation/signal-app-identifier.validator";
import { IsOptional } from "class-validator";

@InputType()
export class UpdateUserSignalAppIdentifierInput implements IUpdateUserSignalAppIdentifierDto {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsSignalAppIdentifier()
  signalAppIdentifier?: string | null;
}
