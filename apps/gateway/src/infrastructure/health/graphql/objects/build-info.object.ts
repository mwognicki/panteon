import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType("BuildInfo")
export class BuildInfoObject {
  @Field()
  version: string;

  @Field()
  sourceSha: string;
}
