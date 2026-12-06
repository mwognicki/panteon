import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import type { ISignalAppStatus } from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export class GetSignalApp {}

@QueryHandler(GetSignalApp)
export class GetSignalAppHandler implements IQueryHandler<GetSignalApp, ISignalAppStatus> {
  constructor(private readonly signalAppService: SignalAppService) {}

  async execute(): Promise<ISignalAppStatus> {
    await this.signalAppService.assertCanManageSignalApp(ContextUtils.user().id);
    return this.signalAppService.getStatus();
  }
}
