import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { UsersModule } from "@panteon/gateway/app/users/users.module";
import signalAppConfig from "@panteon/gateway/infrastructure/signal-app/config/signal-app.config";
import { SignalAppCommands } from "@panteon/gateway/infrastructure/signal-app/cqrs/signal-app.commands";
import { SignalAppQueries } from "@panteon/gateway/infrastructure/signal-app/cqrs/signal-app.queries";
import { SignalAppSettingsEntity } from "@panteon/gateway/infrastructure/signal-app/entities/signal-app-settings.entity";
import { SignalAppResolvers } from "@panteon/gateway/infrastructure/signal-app/graphql/signal-app.resolvers";
import { SignalAppCliService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app-cli.service";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";

@Module({
  imports: [
    ConfigModule.forFeature(signalAppConfig),
    MikroOrmModule.forFeature([SignalAppSettingsEntity]),
    UsersModule,
  ],
  providers: [
    SignalAppService,
    SignalAppCliService,
    ...SignalAppResolvers,
    ...SignalAppCommands,
    ...SignalAppQueries,
  ],
  exports: [SignalAppService],
})
export class SignalAppModule {}
