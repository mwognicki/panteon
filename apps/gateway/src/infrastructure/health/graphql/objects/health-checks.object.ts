import { Field, ObjectType } from "@nestjs/graphql";
import { HealthCheckObject } from "@panteon/gateway/infrastructure/health/graphql/objects/health-check.object";

@ObjectType("HealthChecks")
export class HealthChecksObject {
  @Field(() => HealthCheckObject, { nullable: true })
  postgres?: HealthCheckObject;

  @Field(() => HealthCheckObject, { nullable: true })
  queue?: HealthCheckObject;
}
