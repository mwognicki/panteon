import { Field, InputType } from "@nestjs/graphql";
import { ILoginWithPasswordDto } from "@panteon/gateway/infrastructure/auth/cqrs/commands/login-with-password";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

@InputType()
export class LoginWithPasswordInput implements ILoginWithPasswordDto {
  @Field()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  password: string;
}
