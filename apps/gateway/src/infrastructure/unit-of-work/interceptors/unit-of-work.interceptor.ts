import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { SkipUnitOfWork } from "@panteon/gateway/infrastructure/unit-of-work/decorators/skip-unit-of-work.decorator";
import { UnitOfWorkService } from "@panteon/gateway/infrastructure/unit-of-work/services/unit-of-work.service";
import { Observable } from "rxjs";

@Injectable()
export class UnitOfWorkInterceptor<T> implements NestInterceptor<T, T> {
  constructor(
    private readonly unitOfWork: UnitOfWorkService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<T> {
    if (
      this.reflector.getAllAndOverride(SkipUnitOfWork, [context.getHandler(), context.getClass()])
    ) {
      return next.handle();
    }
    return this.unitOfWork.run(next);
  }
}
