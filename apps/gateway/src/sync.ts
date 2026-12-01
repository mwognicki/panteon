import { parseArgs } from "node:util";

import { MikroORM } from "@mikro-orm/core";
import { NestFactory } from "@nestjs/core";
import { MainModule } from "@panteon/gateway/main.module";

async function bootstrap(): Promise<void> {
  const { values } = parseArgs({
    options: { check: { type: "boolean", default: false } },
  });
  const app = await NestFactory.create(MainModule);
  try {
    const orm = app.get(MikroORM);
    const { fileName } = await orm.migrator.create();
    if (values.check && fileName) {
      console.error(
        `Missing migration: sync generated ${fileName}. Generate and commit the required migration before merging.`,
      );
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
