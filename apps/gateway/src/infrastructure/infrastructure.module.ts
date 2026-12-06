import { Module } from "@nestjs/common";
import { AuthModule } from "@panteon/gateway/infrastructure/auth/auth.module";
import { HealthModule } from "@panteon/gateway/infrastructure/health/health.module";
import { SignalAppModule } from "@panteon/gateway/infrastructure/signal-app/signal-app.module";
import { SmtpModule } from "@panteon/gateway/infrastructure/smtp/smtp.module";
import { UnitOfWorkModule } from "@panteon/gateway/infrastructure/unit-of-work/unit-of-work.module";
import { ValRedModule } from "@panteon/gateway/infrastructure/val-red/val-red.module";

@Module({
  imports: [AuthModule, HealthModule, SignalAppModule, SmtpModule, ValRedModule, UnitOfWorkModule],
})
export class InfrastructureModule {}
