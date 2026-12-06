import { QueryBus } from "@nestjs/cqrs";
import { Query, Resolver } from "@nestjs/graphql";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";
import { GetSignalApp } from "@panteon/gateway/infrastructure/signal-app/cqrs/queries/get-signal-app";
import { SignalAppObject } from "@panteon/gateway/infrastructure/signal-app/graphql/objects/signal-app.object";

@AuthUser()
@Resolver(() => SignalAppObject)
export class SignalAppObjectResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => SignalAppObject, {
    description:
      "Primary user: inspect the stored sending preference, local CLI availability, and historical maintenance diagnostics without contacting Signal.",
  })
  async signalApp(): Promise<SignalAppObject> {
    return this.queryBus.execute(new GetSignalApp());
  }
}
