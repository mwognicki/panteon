import { RequestContext } from "@medibloc/nestjs-request-context";
import { IEvent } from "@nestjs/cqrs";
import { UuidUtils } from "@panteon/gateway/shared/utils/uuid.utils";

export class AppRequestContext extends RequestContext {
  id: string = UuidUtils.v4();
  postTransactionActions: IEvent[] = [];

  addPostTransactionAction(action: IEvent): void {
    this.postTransactionActions.push(action);
  }

  drainPostTransactionActions(): IEvent[] {
    return this.postTransactionActions.splice(0);
  }
}
