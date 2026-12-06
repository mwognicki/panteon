import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalAppService } from "@panteon/gateway/infrastructure/signal-app/services/signal-app.service";
import type { IRegisterSignalAppAccount } from "@panteon/gateway/infrastructure/signal-app/types/signal-app.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IRegisterSignalAppAccountDto extends IRegisterSignalAppAccount {}
export class RegisterSignalAppAccount extends Operation<IRegisterSignalAppAccountDto> {}

@CommandHandler(RegisterSignalAppAccount)
export class RegisterSignalAppAccountHandler implements ICommandHandler<
  RegisterSignalAppAccount,
  true
> {
  constructor(private readonly signalAppService: SignalAppService) {}

  async execute({ dto }: RegisterSignalAppAccount): Promise<true> {
    return this.signalAppService.registerAccount(ContextUtils.user().id, dto);
  }
}
