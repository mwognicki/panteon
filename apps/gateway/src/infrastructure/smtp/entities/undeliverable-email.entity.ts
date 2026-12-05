import { Entity, Property } from "@mikro-orm/decorators/legacy";
import type { ISmtpAddress } from "@panteon/gateway/infrastructure/smtp/types/smtp.types";
import { BaseEntity } from "@panteon/gateway/shared/postgres/base.entity";

@Entity({ tableName: "undeliverable_emails" })
export class UndeliverableEmailEntity extends BaseEntity {
  @Property({ type: "json" })
  to: ISmtpAddress[];

  @Property({ type: "text" })
  subject: string;

  @Property({ type: "text", nullable: true })
  text?: string;

  @Property({ type: "text", nullable: true })
  html?: string;

  @Property()
  reason: string;
}
