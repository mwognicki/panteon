import { Entity, Property } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "@panteon/gateway/shared/postgres/base.entity";

@Entity({ tableName: "undeliverable_emails" })
export class UndeliverableEmailEntity extends BaseEntity {
  @Property({ type: "text", nullable: true })
  from?: string;

  @Property({ type: "json" })
  to: string[];

  @Property({ type: "text" })
  subject: string;

  @Property({ type: "text", nullable: true })
  text?: string;

  @Property({ type: "text", nullable: true })
  html?: string;

  @Property()
  reason: string;
}
