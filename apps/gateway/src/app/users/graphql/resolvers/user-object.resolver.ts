import { QueryBus } from "@nestjs/cqrs";
import { Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";
import { GetMe } from "@panteon/gateway/app/users/cqrs/queries/get-me";
import type { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UserObject } from "@panteon/gateway/app/users/graphql/objects/user.object";
import { UserCountryObject } from "@panteon/gateway/app/users/graphql/objects/user-country.object";
import { UserLanguageObject } from "@panteon/gateway/app/users/graphql/objects/user-language.object";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";

@AuthUser()
@Resolver(() => UserObject)
export class UserObjectResolver {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly usersService: UsersService,
  ) {}

  @Query(() => UserObject)
  async me(): Promise<UserObject> {
    const user: UserEntity = await this.queryBus.execute(new GetMe());
    return this.mapToUserObject(user);
  }

  @ResolveField(() => UserLanguageObject, { nullable: false })
  async language(@Parent() user: UserEntity): Promise<UserLanguageObject> {
    return this.usersService.resolveLanguage(user.language);
  }

  @ResolveField(() => UserCountryObject, { nullable: false })
  country(@Parent() user: UserEntity): UserCountryObject {
    return this.usersService.resolveCountry(user.country);
  }

  private mapToUserObject(user: UserEntity): UserObject {
    return { ...user, signalAppIdentifier: user.signalApp?.identifier };
  }
}
