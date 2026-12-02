import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TerminusModule } from "@nestjs/terminus";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import { HealthResolvers } from "@panteon/gateway/infrastructure/health/graphql/health.resolvers";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { ValRedModule } from "@panteon/gateway/infrastructure/val-red/val-red.module";

@Module({
  imports: [
    TerminusModule,
    ValRedModule,
    ConfigModule.forFeature(postgresConfig),
    ConfigModule.forFeature(valRedConfig),
  ],
  controllers: [HealthController],
  providers: [HealthService, ...HealthResolvers],
})
export class HealthModule {}
