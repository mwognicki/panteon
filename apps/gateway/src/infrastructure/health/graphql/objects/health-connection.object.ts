import { Field, Int, ObjectType } from "@nestjs/graphql";

@ObjectType("HealthConnection")
export class HealthConnectionObject {
  @Field(() => String, { nullable: true })
  host?: string;

  @Field(() => Int, { nullable: true })
  port?: number;

  @Field(() => String, { nullable: true })
  database?: string;

  @Field(() => Boolean, { nullable: true })
  tls?: boolean;
}
