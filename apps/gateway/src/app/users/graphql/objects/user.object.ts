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

  @Field({
    nullable: true,
  })
  firstname?: string;

  @Field({
    nullable: true,
  })
  lastname?: string;

  @Field({ nullable: true })
  timezone?: string;

  @Field({ nullable: true })
  signalAppIdentifier?: string;
}
