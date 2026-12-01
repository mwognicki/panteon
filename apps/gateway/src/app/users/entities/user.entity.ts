import { Opt } from "@mikro-orm/core";
import { Entity, Property } from "@mikro-orm/decorators/legacy";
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

  @Property({
    type: "boolean",
    default: false,
  })
  isPrimary: boolean & Opt;
}
