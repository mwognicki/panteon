import { Module } from "@nestjs/common";
import { HealthResolvers } from "@panteon/gateway/infrastructure/health/graphql/health.resolvers";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import { ValRedModule } from "@panteon/gateway/infrastructure/val-red/val-red.module";

@Module({
  imports: [ValRedModule],
  controllers: [HealthController],
  providers: [HealthService, ...HealthResolvers],
})
export class HealthModule {}
