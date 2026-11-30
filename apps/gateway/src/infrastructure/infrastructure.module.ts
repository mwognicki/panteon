import { Module } from "@nestjs/common";
import { HealthModule } from "@panteon/gateway/infrastructure/health/health.module";

@Module({
  imports: [HealthModule],
})
export class InfrastructureModule {}
