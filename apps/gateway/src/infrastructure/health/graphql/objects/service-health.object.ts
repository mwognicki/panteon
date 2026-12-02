import { Field, GraphQLISODateTime, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import { ServiceHealthStatus } from "@panteon/gateway/infrastructure/health/types/service-health-status.enum";
import { GraphQLJSON } from "graphql-scalars";

registerEnumType(ServiceHealthStatus, { name: "ServiceHealthStatus" });

@ObjectType("ServiceHealth")
export class ServiceHealthObject {
  @Field()
  service: string;

  @Field(() => ServiceHealthStatus)
  status: ServiceHealthStatus;

  @Field()
  isRequired: boolean;

  @Field(() => String, { nullable: true })
  host?: string;

  @Field(() => Int, { nullable: true })
  port?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  metadata?: unknown;

  @Field(() => String, { nullable: true })
  reason?: string;

  @Field(() => GraphQLISODateTime)
  probedAt: Date;
}
