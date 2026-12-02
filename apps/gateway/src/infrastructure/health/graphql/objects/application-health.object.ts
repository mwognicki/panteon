import { Field, ObjectType, registerEnumType } from "@nestjs/graphql";
import { ApplicationHealthStatus } from "@panteon/gateway/infrastructure/health/types/application-health-status.enum";

registerEnumType(ApplicationHealthStatus, { name: "ApplicationHealthStatus" });

@ObjectType("ApplicationHealth")
export class ApplicationHealthObject {
  @Field(() => ApplicationHealthStatus)
  status: ApplicationHealthStatus;

  @Field(() => String, { nullable: true })
  reason?: string;
}
