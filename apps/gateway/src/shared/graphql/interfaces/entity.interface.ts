import { Field, ID, InterfaceType } from "@nestjs/graphql";

@InterfaceType()
export abstract class EntityInterface {
  @Field(() => ID)
  id: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
