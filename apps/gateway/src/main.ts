import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { MainModule } from "@panteon/gateway/main.module";
import { createValidationException } from "@panteon/gateway/shared/validation/validation-exception.factory";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(MainModule);
  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory: createValidationException,
      transform: true,
      validationError: { target: false, value: false },
      whitelist: true,
    }),
  );
  app.enableShutdownHooks();
  const users = app.get(UsersService);
  await users.createPrimaryUser();
  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>("app.port");
  await app.listen(port);
  Logger.log(`🚀 Gateway running on port ${port}`);
}

void bootstrap();
