import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import smtpConfig from "@panteon/gateway/infrastructure/smtp/config/smtp.config";
import { UndeliverableEmailEntity } from "@panteon/gateway/infrastructure/smtp/entities/undeliverable-email.entity";
import { SmtpService } from "@panteon/gateway/infrastructure/smtp/services/smtp.service";

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(smtpConfig),
    MikroOrmModule.forFeature([UndeliverableEmailEntity]),
  ],
  providers: [SmtpService],
  exports: [SmtpService],
})
export class SmtpModule {}
