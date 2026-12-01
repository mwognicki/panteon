import { MikroORM } from "@mikro-orm/core";
import { NestFactory } from "@nestjs/core";
import { MainModule } from "@panteon/gateway/main.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(MainModule);
  const orm = app.get(MikroORM);
  const migrator = orm.migrator;
  await migrator.up();

  process.exit(0);
}

void bootstrap();
