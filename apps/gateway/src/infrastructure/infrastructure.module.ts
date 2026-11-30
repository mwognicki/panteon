import { HealthModule } from "@panteon/gateway/infrastructure/health/health.module";
import { Module } from "@nestjs/common";

@Module({
  imports: [HealthModule],
})
export class InfrastructureModule {}
