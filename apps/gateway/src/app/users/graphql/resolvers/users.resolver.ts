import { CommandBus } from "@nestjs/cqrs";
import { Args, Mutation, Resolver } from "@nestjs/graphql";
import { UpdateUser } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { UpdateUserCountry } from "@panteon/gateway/app/users/cqrs/commands/update-user-country";
import { UpdateUserEmail } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { UpdateUserLanguage } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { UpdateUserPassword } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";
import { UpdateUserSignalAppIdentifier } from "@panteon/gateway/app/users/cqrs/commands/update-user-signal-app-identifier";
import { UpdateUserTimezone } from "@panteon/gateway/app/users/cqrs/commands/update-user-timezone";
import { UpdateUserInput } from "@panteon/gateway/app/users/graphql/inputs/update-user.input";
import { UpdateUserCountryInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-country.input";
import { UpdateUserEmailInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-email.input";
import { UpdateUserLanguageInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-language.input";
import { UpdateUserPasswordInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-password.input";
import { UpdateUserSignalAppIdentifierInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-signal-app-identifier.input";
import { UpdateUserTimezoneInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-timezone.input";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";

/**
 * @llm This resolver groups mutations only.
 */
@AuthUser()
@Resolver()
export class UsersResolver {
  constructor(private readonly commandBus: CommandBus) {}

  @Mutation(() => Boolean)
  async updateUserPassword(
    @Args(`updateUserPasswordInput`, {
      type: () => UpdateUserPasswordInput,
    })
    dto: UpdateUserPasswordInput,
  ) {
    return this.commandBus.execute(new UpdateUserPassword(dto));
  }

  @Mutation(() => Boolean)
  async updateUserEmail(
    @Args(`updateUserEmailInput`, {
      type: () => UpdateUserEmailInput,
    })
    dto: UpdateUserEmailInput,
  ) {
    return this.commandBus.execute(new UpdateUserEmail(dto));
  }

  @Mutation(() => Boolean)
  async updateUserLanguage(
    @Args(`updateUserLanguageInput`, {
      type: () => UpdateUserLanguageInput,
    })
    dto: UpdateUserLanguageInput,
  ) {
    return this.commandBus.execute(new UpdateUserLanguage(dto));
  }

  @Mutation(() => Boolean)
  async updateUserCountry(
    @Args("updateUserCountryInput", {
      type: () => UpdateUserCountryInput,
    })
    dto: UpdateUserCountryInput,
  ) {
    return this.commandBus.execute(new UpdateUserCountry(dto));
  }

  @Mutation(() => Boolean)
  async updateUserTimezone(
    @Args(`updateUserTimezoneInput`, {
      type: () => UpdateUserTimezoneInput,
    })
    dto: UpdateUserTimezoneInput,
  ) {
    return this.commandBus.execute(new UpdateUserTimezone(dto));
  }

  @Mutation(() => Boolean)
  async updateUserSignalAppIdentifier(
    @Args(`updateUserSignalAppIdentifierInput`, {
      type: () => UpdateUserSignalAppIdentifierInput,
    })
    dto: UpdateUserSignalAppIdentifierInput,
  ) {
    return this.commandBus.execute(new UpdateUserSignalAppIdentifier(dto));
  }

  @Mutation(() => Boolean)
  async updateUser(
    @Args(`updateUserInput`, {
      type: () => UpdateUserInput,
    })
    dto: UpdateUserInput,
  ) {
    return this.commandBus.execute(new UpdateUser(dto));
  }
}
