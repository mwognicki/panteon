import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";

@Module({
  imports: [ConfigModule.forFeature(valRedConfig)],
  providers: [ValRedService],
  exports: [ValRedService],
})
export class ValRedModule {}
