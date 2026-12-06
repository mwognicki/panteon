import { CommandBus } from "@nestjs/cqrs";
import { Args, Mutation, Resolver } from "@nestjs/graphql";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";
import { OptInSignal } from "@panteon/gateway/infrastructure/signal/cqrs/commands/opt-in-signal";
import { OptOutSignal } from "@panteon/gateway/infrastructure/signal/cqrs/commands/opt-out-signal";
import { RegisterSignalAccount } from "@panteon/gateway/infrastructure/signal/cqrs/commands/register-signal-account";
import { VerifySignalAccount } from "@panteon/gateway/infrastructure/signal/cqrs/commands/verify-signal-account";
import { RegisterSignalAccountInput } from "@panteon/gateway/infrastructure/signal/graphql/inputs/register-signal-account.input";
import { VerifySignalAccountInput } from "@panteon/gateway/infrastructure/signal/graphql/inputs/verify-signal-account.input";

@AuthUser()
@Resolver()
export class SignalResolver {
  constructor(private readonly commandBus: CommandBus) {}

  @Mutation(() => Boolean, {
    description:
      "Primary user: opt in to gateway-wide sending independently of recipient setup and CLI availability.",
  })
  async optInSignal(): Promise<true> {
    return this.commandBus.execute(new OptInSignal());
  }

  @Mutation(() => Boolean, {
    description:
      "Primary user: stop admitting new sends; preserve the sender account and ongoing shell maintenance.",
  })
  async optOutSignal(): Promise<true> {
    return this.commandBus.execute(new OptOutSignal());
  }

  @Mutation(() => Boolean, {
    description:
      "Primary user: register or retry registration of the dedicated Gateway sender. Does not enable sending.",
  })
  async registerSignalAccount(
    @Args("registerSignalAccountInput", { type: () => RegisterSignalAccountInput })
    dto: RegisterSignalAccountInput,
  ): Promise<true> {
    return this.commandBus.execute(new RegisterSignalAccount(dto));
  }

  @Mutation(() => Boolean, {
    description:
      "Primary user: verify the persisted Gateway sender using its SMS/voice code. Does not enable sending.",
  })
  async verifySignalAccount(
    @Args("verifySignalAccountInput", { type: () => VerifySignalAccountInput })
    dto: VerifySignalAccountInput,
  ): Promise<true> {
    return this.commandBus.execute(new VerifySignalAccount(dto));
  }
}
