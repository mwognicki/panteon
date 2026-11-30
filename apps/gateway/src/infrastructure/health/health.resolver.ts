import { Query, Resolver } from "@nestjs/graphql";
import { HealthObject } from "@panteon/gateway/infrastructure/health/health.object";

@Resolver(() => HealthObject)
export class HealthResolver {
  @Query(() => HealthObject)
  health(): HealthObject {
    return { status: "ok" };
  }
}
