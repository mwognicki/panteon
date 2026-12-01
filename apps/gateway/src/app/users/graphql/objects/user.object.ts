import { Field, ObjectType } from "@nestjs/graphql";
import { EntityInterface } from "@panteon/gateway/shared/graphql/interfaces/entity.interface";

@ObjectType("User", {
  implements: [EntityInterface],
})
export class UserObject extends EntityInterface {
  @Field()
  email: string;

  @Field(() => Boolean)
  isPrimary: boolean;
}
