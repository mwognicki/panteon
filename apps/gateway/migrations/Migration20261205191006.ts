import { Migration } from "@mikro-orm/migrations";

export class Migration20261205191006 extends Migration {
  override name = "Migration20261205191006";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "undeliverable_emails" ("id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "from" text null, "to" jsonb not null, "subject" text not null, "text" text null, "html" text null, "reason" varchar(255) not null, primary key ("id"));`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "undeliverable_emails" cascade;`);
  }
}
