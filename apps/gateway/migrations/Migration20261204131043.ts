import { Migration } from '@mikro-orm/migrations';

export class Migration20261204131043 extends Migration {

  override name = 'Migration20261204131043';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "timezone" varchar(255) null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "users" drop column "timezone";`);
  }

}
