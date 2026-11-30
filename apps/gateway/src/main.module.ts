import { AppModule } from "@panteon/gateway/app/app.module";
import { InfrastructureModule } from "@panteon/gateway/infrastructure/infrastructure.module";
import { Module } from "@nestjs/common";

@Module({
  imports: [AppModule, InfrastructureModule],
})
export class MainModule {}
