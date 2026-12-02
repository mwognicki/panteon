import { Field, ObjectType } from "@nestjs/graphql";
import type { IUserLanguage } from "@panteon/gateway/app/users/users.types";

@ObjectType("UserLanguage")
export class UserLanguageObject implements IUserLanguage {
  @Field()
  appLanguage: string;

  @Field({ nullable: true })
  browser?: string;

  @Field({ nullable: true })
  preferred?: string;
}
