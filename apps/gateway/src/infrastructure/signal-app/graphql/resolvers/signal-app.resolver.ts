import { CommandBus } from "@nestjs/cqrs";
import { Args, Mutation, Resolver } from "@nestjs/graphql";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";
import { RegisterSignalAppAccount } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/register-signal-app-account";
import { SetSignalAppSendingEnabled } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/set-signal-app-sending-enabled";
import { VerifySignalAppAccount } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/verify-signal-app-account";
import { RegisterSignalAppAccountInput } from "@panteon/gateway/infrastructure/signal-app/graphql/inputs/register-signal-app-account.input";
import { VerifySignalAppAccountInput } from "@panteon/gateway/infrastructure/signal-app/graphql/inputs/verify-signal-app-account.input";

@AuthUser()
@Resolver()
export class SignalAppResolver {
  constructor(private readonly commandBus: CommandBus) {}

  @Mutation(() => Boolean, {
    description:
      "Primary user: set gateway-wide sending independently of recipient setup and CLI availability. Disabling preserves the sender and ongoing maintenance.",
  })
  async setSignalAppSendingEnabled(
    @Args("isEnabled", { type: () => Boolean }) isEnabled: boolean,
  ): Promise<true> {
    return this.commandBus.execute(new SetSignalAppSendingEnabled({ isEnabled }));
  }

  @Mutation(() => Boolean, {
    description:
      "Primary user: register or retry registration of the dedicated Gateway sender. Does not enable sending.",
  })
  async registerSignalAppAccount(
    @Args("registerSignalAppAccountInput", { type: () => RegisterSignalAppAccountInput })
    dto: RegisterSignalAppAccountInput,
  ): Promise<true> {
    return this.commandBus.execute(new RegisterSignalAppAccount(dto));
  }

  @Mutation(() => Boolean, {
    description:
      "Primary user: verify the persisted Gateway sender using its SMS/voice code. Does not enable sending.",
  })
  async verifySignalAppAccount(
    @Args("verifySignalAppAccountInput", { type: () => VerifySignalAppAccountInput })
    dto: VerifySignalAppAccountInput,
  ): Promise<true> {
    return this.commandBus.execute(new VerifySignalAppAccount(dto));
  }
}
