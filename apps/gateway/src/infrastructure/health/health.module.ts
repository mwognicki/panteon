import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { HealthResolver } from "@panteon/gateway/infrastructure/health/health.resolver";
import { Module } from "@nestjs/common";

@Module({
  controllers: [HealthController],
  providers: [HealthResolver],
})
export class HealthModule {}
