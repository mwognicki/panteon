import { Migration } from "@mikro-orm/migrations";

export class Migration20261205230344 extends Migration {
  override name = "Migration20261205230344";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "signal_settings" ("id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "is_enabled" boolean not null default false, primary key ("id"));`,
    );
    this.addSql(
      `alter table "signal_settings" add constraint "signal_settings_singleton_check" check (id = '9e22a12b-3596-48c7-931c-4e792b2bf45d'::uuid);`,
    );
    this.addSql(
      `insert into "signal_settings" ("id", "created_at", "updated_at", "is_enabled") values ('9e22a12b-3596-48c7-931c-4e792b2bf45d', now(), now(), false);`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "signal_settings" cascade;`);
  }
}
