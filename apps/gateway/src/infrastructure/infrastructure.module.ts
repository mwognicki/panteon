import { Module } from "@nestjs/common";
import { AuthModule } from "@panteon/gateway/infrastructure/auth/auth.module";
import { HealthModule } from "@panteon/gateway/infrastructure/health/health.module";
import { RedisModule } from "@panteon/gateway/infrastructure/redis/redis.module";
import { UnitOfWorkModule } from "@panteon/gateway/infrastructure/unit-of-work/unit-of-work.module";

@Module({
  imports: [AuthModule, HealthModule, RedisModule, UnitOfWorkModule],
})
export class InfrastructureModule {}
