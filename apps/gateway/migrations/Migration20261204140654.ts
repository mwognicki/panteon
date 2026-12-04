import { Migration } from '@mikro-orm/migrations';

export class Migration20261204140654 extends Migration {

  override name = 'Migration20261204140654';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "signal_app_identifier" text null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "users" drop column "signal_app_identifier";`);
  }

}
