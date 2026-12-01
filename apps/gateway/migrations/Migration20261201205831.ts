import { Migration } from '@mikro-orm/migrations';

export class Migration20261201205831 extends Migration {

  override name = 'Migration20261201205831';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "firstname" varchar(128) null, add "lastname" varchar(128) null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "users" drop column "firstname", drop column "lastname";`);
  }

}
