import { MainModule } from "@panteon/gateway/main.module";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(MainModule);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );
  app.enableShutdownHooks();
  const config = app.get(ConfigService);
  const port = config.get<number>("app.port", 3000);
  await app.listen(port);
}

bootstrap();
