import { Field, InputType } from "@nestjs/graphql";
import { IRefreshAccessTokenDto } from "@panteon/gateway/infrastructure/auth/cqrs/commands/refresh-access-token";
import { IsNotEmpty, IsString } from "class-validator";

@InputType()
export class RefreshAccessTokenInput implements IRefreshAccessTokenDto {
  @Field()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
