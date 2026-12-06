import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import type { IVerifySignalAppAccount } from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IVerifySignalAppAccountDto extends IVerifySignalAppAccount {}
export class VerifySignalAppAccount extends Operation<IVerifySignalAppAccountDto> {}

@CommandHandler(VerifySignalAppAccount)
export class VerifySignalAppAccountHandler implements ICommandHandler<
  VerifySignalAppAccount,
  true
> {
  constructor(private readonly signalAppService: SignalAppService) {}

  async execute({ dto }: VerifySignalAppAccount): Promise<true> {
    return this.signalAppService.verifyAccount(ContextUtils.user().id, dto);
  }
}
