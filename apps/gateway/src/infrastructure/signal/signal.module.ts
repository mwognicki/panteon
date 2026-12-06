import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { UsersModule } from "@panteon/gateway/app/users/users.module";
import signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalCommands } from "@panteon/gateway/infrastructure/signal/cqrs/signal.commands";
import { SignalQueries } from "@panteon/gateway/infrastructure/signal/cqrs/signal.queries";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SignalResolver } from "@panteon/gateway/infrastructure/signal/graphql/resolvers/signal.resolver";
import { SignalDiagnosticsResolver } from "@panteon/gateway/infrastructure/signal/graphql/resolvers/signal-diagnostics.resolver";
import { SignalStatusResolver } from "@panteon/gateway/infrastructure/signal/graphql/resolvers/signal-status.resolver";
import { SignalCliService } from "@panteon/gateway/infrastructure/signal/services/signal-cli.service";
import { SignalDiagnosticsService } from "@panteon/gateway/infrastructure/signal/services/signal-diagnostics.service";
import { SignalOutboundService } from "@panteon/gateway/infrastructure/signal/services/signal-outbound.service";
import { SignalProvisioningService } from "@panteon/gateway/infrastructure/signal/services/signal-provisioning.service";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import {
  probeSignalCli,
  SIGNAL_CLI_PROBE,
} from "@panteon/gateway/infrastructure/signal/signal-cli.probe";
import {
  runSignalProcess,
  SIGNAL_PROCESS_RUNNER,
} from "@panteon/gateway/infrastructure/signal/signal-process.runner";
import {
  readSignalSnapshot,
  SIGNAL_SNAPSHOT_READER,
} from "@panteon/gateway/infrastructure/signal/signal-snapshot.reader";

@Module({
  imports: [
    ConfigModule.forFeature(signalConfig),
    MikroOrmModule.forFeature([SignalSettingsEntity]),
    UsersModule,
  ],
  providers: [
    SignalService,
    SignalCliService,
    SignalDiagnosticsService,
    SignalOutboundService,
    SignalProvisioningService,
    SignalResolver,
    SignalDiagnosticsResolver,
    SignalStatusResolver,
    ...SignalCommands,
    ...SignalQueries,
    { provide: SIGNAL_CLI_PROBE, useValue: probeSignalCli },
    { provide: SIGNAL_PROCESS_RUNNER, useValue: runSignalProcess },
    { provide: SIGNAL_SNAPSHOT_READER, useValue: readSignalSnapshot },
  ],
  exports: [SignalService, SignalOutboundService],
})
export class SignalModule {}
