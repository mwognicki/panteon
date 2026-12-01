import { Field, InputType } from "@nestjs/graphql";
import { IUpdateUserPasswordDto } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";
import { IsIn, IsNotEmpty, IsString, IsStrongPassword, ValidateIf } from "class-validator";

@InputType()
export class UpdateUserPasswordInput implements IUpdateUserPasswordDto {
  @Field()
  @IsNotEmpty()
  @IsString()
  currentPassword: string;

  @Field()
  @IsNotEmpty()
  @IsStrongPassword()
  newPassword: string;

  @Field()
  @IsNotEmpty()
  @IsIn([-1])
  @ValidateIf(
    (_dto: UpdateUserPasswordInput) =>
      !!_dto.newPassword && _dto.newPasswordConfirmation !== _dto.newPassword,
  )
  newPasswordConfirmation: string;
}
