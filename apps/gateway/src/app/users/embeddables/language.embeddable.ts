import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class LanguageEmbeddable {
  @Property({
    nullable: true,
    length: 8,
  })
  browser?: string;

  @Property({
    nullable: true,
    length: 8,
  })
  preferred?: string;
}
