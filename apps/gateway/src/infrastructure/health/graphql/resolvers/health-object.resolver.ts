import { Query, Resolver } from "@nestjs/graphql";
import { HealthObject } from "@panteon/gateway/infrastructure/health/graphql/objects/health.object";

@Resolver(() => HealthObject)
export class HealthObjectResolver {
  @Query(() => HealthObject)
  health(): HealthObject {
    return { status: "ok" };
  }
}
