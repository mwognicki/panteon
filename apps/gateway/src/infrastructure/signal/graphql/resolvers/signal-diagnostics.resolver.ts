import { QueryBus } from "@nestjs/cqrs";
import { Query, Resolver } from "@nestjs/graphql";
import { AuthUser } from "@panteon/gateway/infrastructure/auth/decorators/auth-user";
import { GetSignalDiagnostics } from "@panteon/gateway/infrastructure/signal/cqrs/queries/get-signal-diagnostics";
import { SignalDiagnosticsObject } from "@panteon/gateway/infrastructure/signal/graphql/objects/signal-diagnostics.object";

@AuthUser()
@Resolver(() => SignalDiagnosticsObject)
export class SignalDiagnosticsResolver {
  constructor(private readonly queryBus: QueryBus) {}

  @Query(() => SignalDiagnosticsObject, {
    description:
      "Primary user: read historical shell-maintenance diagnostics without running the client or contacting Signal.",
  })
  async signalDiagnostics(): Promise<SignalDiagnosticsObject> {
    return this.queryBus.execute(new GetSignalDiagnostics());
  }
}
