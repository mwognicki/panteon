import { Migration } from '@mikro-orm/migrations';

export class Migration20261202174028 extends Migration {

  override name = 'Migration20261202174028';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "language_browser" varchar(8) null, add "language_preferred" varchar(8) null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "users" drop column "language_browser", drop column "language_preferred";`);
  }

}
