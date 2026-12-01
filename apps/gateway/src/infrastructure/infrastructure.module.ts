import { Module } from "@nestjs/common";
import { AuthModule } from "@panteon/gateway/infrastructure/auth/auth.module";
import { HealthModule } from "@panteon/gateway/infrastructure/health/health.module";
import { UnitOfWorkModule } from "@panteon/gateway/infrastructure/unit-of-work/unit-of-work.module";

@Module({
  imports: [AuthModule, HealthModule, UnitOfWorkModule],
})
export class InfrastructureModule {}
