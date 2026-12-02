import { Field, ObjectType } from "@nestjs/graphql";
import { HealthConnectionObject } from "@panteon/gateway/infrastructure/health/graphql/objects/health-connection.object";

@ObjectType("HealthCheck")
export class HealthCheckObject {
  @Field()
  status: string;

  @Field(() => String, { nullable: true })
  configurationStatus?: string;

  @Field(() => HealthConnectionObject, { nullable: true })
  connection?: HealthConnectionObject;

  @Field(() => String, { nullable: true })
  message?: string;
}
