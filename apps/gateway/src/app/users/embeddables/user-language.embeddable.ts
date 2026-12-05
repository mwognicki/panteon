import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class UserLanguageEmbeddable {
  @Property({
    nullable: true,
    length: 2,
  })
  browser?: string;

  @Property({
    nullable: true,
    length: 2,
  })
  preferred?: string;
}
