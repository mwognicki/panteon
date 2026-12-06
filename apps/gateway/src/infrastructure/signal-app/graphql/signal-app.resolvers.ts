import { SignalAppObjectResolver } from "@panteon/gateway/infrastructure/signal-app/graphql/resolvers/signal-app-object.resolver";
import { SignalAppResolver } from "@panteon/gateway/infrastructure/signal-app/graphql/resolvers/signal-app.resolver";

export const SignalAppResolvers = [SignalAppResolver, SignalAppObjectResolver];
