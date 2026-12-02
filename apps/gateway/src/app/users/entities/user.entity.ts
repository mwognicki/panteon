import { Opt } from "@mikro-orm/core";
import { Embedded, Entity, Property } from "@mikro-orm/decorators/legacy";
import { LanguageEmbeddable } from "@panteon/gateway/app/users/embeddables/language.embeddable";
import { BaseEntity } from "@panteon/gateway/shared/postgres/base.entity";

@Entity({
  tableName: "users",
})
export class UserEntity extends BaseEntity {
  @Property({
    unique: true,
  })
  email: string;

  @Property()
  password: string;

  @Property({
    nullable: true,
    length: 128,
  })
  firstname?: string;

  @Property({
    nullable: true,
    length: 128,
  })
  lastname?: string;

  @Embedded(() => LanguageEmbeddable)
  language: LanguageEmbeddable & Opt = new LanguageEmbeddable();

  @Property({
    type: "boolean",
    default: false,
  })
  isPrimary: boolean & Opt;
}
