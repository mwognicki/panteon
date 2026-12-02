import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import valRedConfig from "./val-red.config";
import { ValRedService } from "./val-red.service";

@Module({
  imports: [ConfigModule.forFeature(valRedConfig)],
  providers: [ValRedService],
  exports: [ValRedService],
})
export class ValRedModule {}
