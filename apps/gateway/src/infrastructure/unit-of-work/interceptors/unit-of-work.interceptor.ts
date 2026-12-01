import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { UnitOfWorkService } from "@panteon/gateway/infrastructure/unit-of-work/services/unit-of-work.service";
import { Observable } from "rxjs";

@Injectable()
export class UnitOfWorkInterceptor<T> implements NestInterceptor<T, T> {
  constructor(private readonly unitOfWork: UnitOfWorkService) {}

  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<T> {
    return this.unitOfWork.run(next);
  }
}
