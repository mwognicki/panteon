import { Field, InputType } from "@nestjs/graphql";
import { IUpdateUserEmailDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { IsEmail, IsNotEmpty } from "class-validator";

@InputType()
export class UpdateUserEmailInput implements IUpdateUserEmailDto {
  @Field()
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
