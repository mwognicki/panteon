import "reflect-metadata";

import { NestFactory } from "@nestjs/core";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { MainModule } from "@panteon/gateway/main.module";

export async function resetPrimaryPassword(): Promise<void> {
  const app = await NestFactory.createApplicationContext(MainModule, {
    abortOnError: false,
    logger: false,
  });

  let password: string;
  try {
    password = await app.get(UsersService).regeneratePrimaryPassword();
  } finally {
    await app.close();
  }

  console.log(`New primary user password: ${password}`);
}

if (require.main === module) {
  resetPrimaryPassword().catch((error: unknown) => {
    console.error(
      "Primary user password recovery failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exitCode = 1;
  });
}
