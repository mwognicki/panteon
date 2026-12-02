import { BuildInfoObjectResolver } from "@panteon/gateway/infrastructure/health/graphql/resolvers/build-info-object.resolver";
import { HealthObjectResolver } from "@panteon/gateway/infrastructure/health/graphql/resolvers/health-object.resolver";

export const HealthResolvers = [HealthObjectResolver, BuildInfoObjectResolver];
