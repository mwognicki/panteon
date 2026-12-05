import { Migration } from "@mikro-orm/migrations";

export class Migration20261205121947 extends Migration {
  override name = "Migration20261205121947";

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "users" add "country_browser" varchar(2) null, add "country_preferred" varchar(2) null;`,
    );
    this.addSql(`update "users" set
      "country_browser" = nullif(upper(split_part(replace("language_browser", '_', '-'), '-', 2)), ''),
      "country_preferred" = nullif(upper(split_part(replace("language_preferred", '_', '-'), '-', 2)), ''),
      "language_browser" = nullif(lower(split_part(replace("language_browser", '_', '-'), '-', 1)), ''),
      "language_preferred" = nullif(lower(split_part(replace("language_preferred", '_', '-'), '-', 1)), '');`);
    this.addSql(
      `alter table "users" alter column "language_browser" type varchar(2) using ("language_browser"::varchar(2));`,
    );
    this.addSql(
      `alter table "users" alter column "language_preferred" type varchar(2) using ("language_preferred"::varchar(2));`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`do $$ begin
      if exists (select 1 from "users" where
        ("country_browser" is not null and "language_browser" is null) or
        ("country_preferred" is not null and "language_preferred" is null)) then
        raise exception 'Cannot restore combined preferences: a country has no language at the same preference level';
      end if;
    end $$;`);
    this.addSql(
      `alter table "users" alter column "language_browser" type varchar(8) using ("language_browser"::varchar(8));`,
    );
    this.addSql(
      `alter table "users" alter column "language_preferred" type varchar(8) using ("language_preferred"::varchar(8));`,
    );
    this.addSql(`update "users" set
      "language_browser" = nullif(concat_ws('-', "language_browser", "country_browser"), ''),
      "language_preferred" = nullif(concat_ws('-', "language_preferred", "country_preferred"), '');`);
    this.addSql(
      `alter table "users" drop column "country_browser", drop column "country_preferred";`,
    );
  }
}
