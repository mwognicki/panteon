import { Field, InputType } from "@nestjs/graphql";
import { IUpdateUserDto } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

@InputType()
export class UpdateUserInput implements IUpdateUserDto {
  @Field(() => String, {
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(128)
  firstname?: string | null;

  @Field(() => String, {
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(128)
  lastname?: string | null;
}
