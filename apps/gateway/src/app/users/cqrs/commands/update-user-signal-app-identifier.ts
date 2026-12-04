import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserSignalAppIdentifierDto {
  signalAppIdentifier?: string | null;
}

export class UpdateUserSignalAppIdentifier extends Operation<IUpdateUserSignalAppIdentifierDto> {}

@CommandHandler(UpdateUserSignalAppIdentifier)
export class UpdateUserSignalAppIdentifierHandler
  implements ICommandHandler<UpdateUserSignalAppIdentifier, true>
{
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserSignalAppIdentifier): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    this.usersService.updateSignalAppIdentifier(user, dto.signalAppIdentifier);
    return true;
  }
}
