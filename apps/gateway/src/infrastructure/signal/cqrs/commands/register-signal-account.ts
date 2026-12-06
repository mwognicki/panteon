import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalProvisioningService } from "@panteon/gateway/infrastructure/signal/services/signal-provisioning.service";
import type { IRegisterSignalAccount } from "@panteon/gateway/infrastructure/signal/types/signal-provisioning.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IRegisterSignalAccountDto extends IRegisterSignalAccount {}
export class RegisterSignalAccount extends Operation<IRegisterSignalAccountDto> {}

@CommandHandler(RegisterSignalAccount)
export class RegisterSignalAccountHandler implements ICommandHandler<RegisterSignalAccount, true> {
  constructor(private readonly provisioning: SignalProvisioningService) {}

  async execute({ dto }: RegisterSignalAccount): Promise<true> {
    return this.provisioning.register(ContextUtils.user().id, dto);
  }
}
