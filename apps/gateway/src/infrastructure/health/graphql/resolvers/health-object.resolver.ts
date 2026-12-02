import { Query, Resolver } from "@nestjs/graphql";
import { HealthObject } from "@panteon/gateway/infrastructure/health/graphql/objects/health.object";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import { SkipUnitOfWork } from "@panteon/gateway/infrastructure/unit-of-work/decorators/skip-unit-of-work.decorator";

@Resolver(() => HealthObject)
export class HealthObjectResolver {
  constructor(private readonly healthService: HealthService) {}

  @Query(() => HealthObject)
  @SkipUnitOfWork(true)
  health(): Promise<HealthObject> {
    return this.healthService.check();
  }
}
