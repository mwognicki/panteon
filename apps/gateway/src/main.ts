import { Logger, ValidationPipe } from "@nestjs/common";
import type { CorsOptionsCallback } from "@nestjs/common/interfaces/external/cors-options.interface";
import type { ConfigType } from "@nestjs/config";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type corsConfig from "@panteon/gateway/config/cors.config";
import { MainModule } from "@panteon/gateway/main.module";
import { createValidationException } from "@panteon/gateway/shared/validation/create-validation-exception";
import type { Request } from "express";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(MainModule);
  const config = app.get(ConfigService);
  const cors = config.getOrThrow<ConfigType<typeof corsConfig>>("cors");
  app.enableCors((request: Request, callback: CorsOptionsCallback) => {
    callback(null, /^\/graphql\/?$/.test(request.path) ? cors : { origin: false });
  });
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
  const port = config.getOrThrow<number>("app.port");
  await app.listen(port);
  Logger.log(`🚀 Gateway running on port ${port}`);
}

void bootstrap();
