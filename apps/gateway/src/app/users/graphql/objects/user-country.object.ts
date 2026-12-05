import { Field, ObjectType } from "@nestjs/graphql";
import type { IUserCountry } from "@panteon/gateway/app/users/users.types";

@ObjectType("UserCountry")
export class UserCountryObject implements IUserCountry {
  @Field({ description: "Effective ISO 3166-1 alpha-2 country code for regional formatting." })
  app: string;

  @Field({ nullable: true })
  browser?: string;

  @Field({ nullable: true })
  preferred?: string;
}
