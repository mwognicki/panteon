import { Field, ObjectType } from "@nestjs/graphql";
import { HealthChecksObject } from "@panteon/gateway/infrastructure/health/graphql/objects/health-checks.object";

@ObjectType("Health")
export class HealthObject {
  @Field()
  status: string;

  @Field(() => HealthChecksObject, { nullable: true })
  info?: HealthChecksObject;

  @Field(() => HealthChecksObject, { nullable: true })
  error?: HealthChecksObject;

  @Field(() => HealthChecksObject)
  details: HealthChecksObject;
}
