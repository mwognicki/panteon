import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export class OptInSignal {}

@CommandHandler(OptInSignal)
export class OptInSignalHandler implements ICommandHandler<OptInSignal, true> {
  constructor(private readonly signalService: SignalService) {}

  async execute(): Promise<true> {
    return this.signalService.setEnabled(ContextUtils.user().id, true);
  }
}
