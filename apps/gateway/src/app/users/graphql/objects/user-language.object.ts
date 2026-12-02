import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType("UserLanguage")
export class UserLanguageObject {
  @Field({ nullable: true })
  browser?: string;

  @Field({ nullable: true })
  preferred?: string;
}
