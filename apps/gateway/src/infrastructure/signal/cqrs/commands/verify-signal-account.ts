import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { SignalProvisioningService } from "@panteon/gateway/infrastructure/signal/services/signal-provisioning.service";
import type { IVerifySignalAccount } from "@panteon/gateway/infrastructure/signal/types/signal-provisioning.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IVerifySignalAccountDto extends IVerifySignalAccount {}
export class VerifySignalAccount extends Operation<IVerifySignalAccountDto> {}

@CommandHandler(VerifySignalAccount)
export class VerifySignalAccountHandler implements ICommandHandler<VerifySignalAccount, true> {
  constructor(private readonly provisioning: SignalProvisioningService) {}

  async execute({ dto }: VerifySignalAccount): Promise<true> {
    return this.provisioning.verify(ContextUtils.user().id, dto);
  }
}
