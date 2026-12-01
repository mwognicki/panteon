import { QueryBus } from "@nestjs/cqrs";
import { Query, Resolver } from "@nestjs/graphql";
import { GetMe } from "@panteon/gateway/app/users/cqrs/queries/get-me";
import { UserObject } from "@panteon/gateway/app/users/graphql/objects/user.object";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";

@AuthUser()
@Resolver(() => UserObject)
export class UserObjectResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => UserObject)
  async me(): Promise<UserObject> {
    return this.queryBus.execute(new GetMe());
  }
}
