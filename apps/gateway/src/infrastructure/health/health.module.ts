import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthResolvers } from "@panteon/gateway/infrastructure/health/graphql/health.resolvers";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";

@Module({
  imports: [ConfigModule],
  controllers: [HealthController],
  providers: [HealthService, ...HealthResolvers],
})
export class HealthModule {}
