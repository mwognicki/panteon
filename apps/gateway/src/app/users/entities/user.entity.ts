import { Opt } from "@mikro-orm/core";
import { Embedded, Entity, Property } from "@mikro-orm/decorators/legacy";
import { UserLanguageEmbeddable } from "@panteon/gateway/app/users/embeddables/user-language.embeddable";
import { UserSignalEmbeddable } from "@panteon/gateway/app/users/embeddables/user-signal.embeddable";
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

  @Embedded(() => UserLanguageEmbeddable, { nullable: true })
  language?: UserLanguageEmbeddable;

  @Property({ nullable: true })
  timezone?: string;

  @Embedded(() => UserSignalEmbeddable, { nullable: true })
  signal?: UserSignalEmbeddable;

  @Property({
    type: "boolean",
    default: false,
  })
  isPrimary: boolean & Opt;
}
