import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { UnitOfWorkInterceptor } from "@panteon/gateway/infrastructure/unit-of-work/interceptors/unit-of-work.interceptor";
import { UnitOfWorkService } from "@panteon/gateway/infrastructure/unit-of-work/services/unit-of-work.service";

@Module({
  providers: [
    UnitOfWorkService,
    {
      provide: APP_INTERCEPTOR,
      useClass: UnitOfWorkInterceptor,
    },
  ],
})
export class UnitOfWorkModule {}
