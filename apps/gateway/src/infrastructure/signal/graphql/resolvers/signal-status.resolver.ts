import { QueryBus } from "@nestjs/cqrs";
import { Query, Resolver } from "@nestjs/graphql";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";
import { GetSignalStatus } from "@panteon/gateway/infrastructure/signal/cqrs/queries/get-signal-status";
import { SignalStatusObject } from "@panteon/gateway/infrastructure/signal/graphql/objects/signal-status.object";

@AuthUser()
@Resolver(() => SignalStatusObject)
export class SignalStatusResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => SignalStatusObject, {
    description:
      "Primary user: inspect the stored sending preference and local CLI availability without contacting Signal.",
  })
  async signalStatus(): Promise<SignalStatusObject> {
    return this.queryBus.execute(new GetSignalStatus());
  }
}
