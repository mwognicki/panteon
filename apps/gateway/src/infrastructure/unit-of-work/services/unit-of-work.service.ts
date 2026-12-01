import { RequestContext } from "@medibloc/nestjs-request-context";
import { EntityManager } from "@mikro-orm/postgresql";
import { CallHandler, Injectable } from "@nestjs/common";
import { EventBus } from "@nestjs/cqrs";
import { AppRequestContext } from "@panteon/gateway/shared/context/app.request-context";
import { defer, from, lastValueFrom, Observable } from "rxjs";

@Injectable()
export class UnitOfWorkService {
  constructor(
    private readonly entityManager: EntityManager,
    private readonly eventBus: EventBus,
  ) {}

  run<T>(work: CallHandler<T>): Observable<T> {
    return defer(() => from(this.runInTransaction(work)));
  }

  private async runInTransaction<T>(work: CallHandler<T>): Promise<T> {
    const context = RequestContext.get<AppRequestContext>();

    try {
      const result = await this.entityManager.transactional(() =>
        lastValueFrom(work.handle()),
      );

      for (const action of context.drainPostTransactionActions()) {
        this.eventBus.publish(action);
      }

      return result;
    } catch (error) {
      context.drainPostTransactionActions();
      throw error;
    }
  }
}
