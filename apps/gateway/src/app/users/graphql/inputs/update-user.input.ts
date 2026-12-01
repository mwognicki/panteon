import { Field, InputType } from "@nestjs/graphql";
import { IUpdateUserDto } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { IsOptional, IsString, MinLength } from "class-validator";

@InputType()
export class UpdateUserInput implements IUpdateUserDto {
  @Field(() => String, {
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  firstname?: string | null;

  @Field(() => String, {
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  lastname?: string | null;
}
