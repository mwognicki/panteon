import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class HealthObject {
  @Field()
  status: string;
}
