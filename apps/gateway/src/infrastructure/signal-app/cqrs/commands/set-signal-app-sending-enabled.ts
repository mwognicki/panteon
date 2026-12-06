import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface ISetSignalAppSendingEnabledDto {
  isEnabled: boolean;
}
export class SetSignalAppSendingEnabled extends Operation<ISetSignalAppSendingEnabledDto> {}

@CommandHandler(SetSignalAppSendingEnabled)
export class SetSignalAppSendingEnabledHandler implements ICommandHandler<
  SetSignalAppSendingEnabled,
  true
> {
  constructor(private readonly signalAppService: SignalAppService) {}

  async execute({ dto }: SetSignalAppSendingEnabled): Promise<true> {
    return this.signalAppService.setSendingEnabled(ContextUtils.user().id, dto.isEnabled);
  }
}
