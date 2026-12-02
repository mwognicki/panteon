import { Module } from "@nestjs/common";
import { HealthResolvers } from "@panteon/gateway/infrastructure/health/graphql/health.resolvers";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";

@Module({
  controllers: [HealthController],
  providers: [...HealthResolvers],
})
export class HealthModule {}
