import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type { IUpdateUserLocalization } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserLocalizationDto extends IUpdateUserLocalization {}

export class UpdateUserLocalization extends Operation<IUpdateUserLocalizationDto> {}

@CommandHandler(UpdateUserLocalization)
export class UpdateUserLocalizationHandler implements ICommandHandler<
  UpdateUserLocalization,
  true
> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserLocalization): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    this.usersService.updateLocalization(user, dto);
    return true;
  }
}
