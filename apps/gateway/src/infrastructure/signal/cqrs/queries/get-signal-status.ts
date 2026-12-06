import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import type { ISignalStatus } from "@panteon/gateway/infrastructure/signal/types/signal.types";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export class GetSignalStatus {}

@QueryHandler(GetSignalStatus)
export class GetSignalStatusHandler implements IQueryHandler<GetSignalStatus, ISignalStatus> {
  constructor(private readonly signalService: SignalService) {}

  async execute(): Promise<ISignalStatus> {
    await this.signalService.assertCanManage(ContextUtils.user().id);
    return this.signalService.getStatus();
  }
}
