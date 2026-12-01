import { Field, Int, ObjectType } from "@nestjs/graphql";

@ObjectType("AuthenticationTokens")
export class AuthenticationTokensObject {
  @Field()
  accessToken: string;

  @Field()
  tokenType: string;

  @Field()
  refreshToken: string;

  @Field(() => Int)
  expiresIn: number;
}
