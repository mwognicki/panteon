import { Migration } from '@mikro-orm/migrations';

export class Migration20261204140237 extends Migration {

  override name = 'Migration20261204140237';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "signal_identifier" text null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "users" drop column "signal_identifier";`);
  }

}
