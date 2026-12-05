import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class UserCountryEmbeddable {
  @Property({ nullable: true, length: 2 })
  browser?: string;

  @Property({ nullable: true, length: 2 })
  preferred?: string;
}
