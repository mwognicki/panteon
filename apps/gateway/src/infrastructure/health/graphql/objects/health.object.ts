import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType("Health")
export class HealthObject {
  @Field()
  status: string;
}
