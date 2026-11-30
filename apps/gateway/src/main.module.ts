import path from "node:path";

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppModule } from "@panteon/gateway/app/app.module";
import appConfig from "@panteon/gateway/config/app.config";
import { InfrastructureModule } from "@panteon/gateway/infrastructure/infrastructure.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: path.resolve(".env"),
    }),
    ConfigModule.forFeature(appConfig),
    AppModule,
    InfrastructureModule,
  ],
})
export class MainModule {}
