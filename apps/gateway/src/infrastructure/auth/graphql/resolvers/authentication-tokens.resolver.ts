import { CommandBus } from "@nestjs/cqrs";
import { Args, Mutation, Resolver } from "@nestjs/graphql";
import { LoginWithPassword } from "@panteon/gateway/infrastructure/auth/cqrs/commands/login-with-password";
import { RefreshAccessToken } from "@panteon/gateway/infrastructure/auth/cqrs/commands/refresh-access-token";
import { LoginWithPasswordInput } from "@panteon/gateway/infrastructure/auth/graphql/inputs/login-with-password.input";
import { RefreshAccessTokenInput } from "@panteon/gateway/infrastructure/auth/graphql/inputs/refresh-access-token.input";
import { AuthenticationTokensObject } from "@panteon/gateway/infrastructure/auth/graphql/objects/authentication-tokens.object";

/**
 * This resolver is bound to the very specific GraphQL object, so it should be the
 * single-object resolver, unlike other resolvers that can group the mutations, all
 * of which return booleans.
 */
@Resolver(() => AuthenticationTokensObject)
export class AuthenticationTokensResolver {
  constructor(private readonly commandBus: CommandBus) {}

  @Mutation(() => AuthenticationTokensObject)
  loginWithPassword(
    @Args("loginWithPasswordInput", {
      type: () => LoginWithPasswordInput,
    })
    input: LoginWithPasswordInput,
  ): Promise<AuthenticationTokensObject> {
    return this.commandBus.execute(new LoginWithPassword(input));
  }

  @Mutation(() => AuthenticationTokensObject)
  refreshAccessToken(
    @Args("refreshAccessTokenInput", {
      type: () => RefreshAccessTokenInput,
    })
    input: RefreshAccessTokenInput,
  ): Promise<AuthenticationTokensObject> {
    return this.commandBus.execute(new RefreshAccessToken(input));
  }
}
