import { Opt } from "@mikro-orm/core";
import { Embedded, Entity, Property } from "@mikro-orm/decorators/legacy";
import { UserCountryEmbeddable } from "@panteon/gateway/app/users/embeddables/user-country.embeddable";
import { UserLanguageEmbeddable } from "@panteon/gateway/app/users/embeddables/user-language.embeddable";
import { UserSignalAppEmbeddable } from "@panteon/gateway/app/users/embeddables/user-signal-app.embeddable";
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

  @Embedded(() => UserCountryEmbeddable, { nullable: true })
  country?: UserCountryEmbeddable;

  @Property({ nullable: true })
  timezone?: string;

  @Embedded(() => UserSignalAppEmbeddable, { nullable: true })
  signalApp?: UserSignalAppEmbeddable;

  @Property({
    type: "boolean",
    default: false,
  })
  isPrimary: boolean & Opt;
}
