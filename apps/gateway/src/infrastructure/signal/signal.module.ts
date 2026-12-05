import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import {
  probeSignalCli,
  SIGNAL_CLI_PROBE,
} from "@panteon/gateway/infrastructure/signal/signal-cli.probe";

@Module({
  imports: [ConfigModule.forFeature(signalConfig), MikroOrmModule.forFeature([SignalSettingsEntity])],
  providers: [SignalService, { provide: SIGNAL_CLI_PROBE, useValue: probeSignalCli }],
  exports: [SignalService],
})
export class SignalModule {}
