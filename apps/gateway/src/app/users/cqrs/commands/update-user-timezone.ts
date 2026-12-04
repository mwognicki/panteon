import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";
import { nullOr } from "@panteon/gateway/shared/utils/null.utils";

export interface IUpdateUserTimezoneDto {
  timezone?: string | null;
}

export class UpdateUserTimezone extends Operation<IUpdateUserTimezoneDto> {}

@CommandHandler(UpdateUserTimezone)
export class UpdateUserTimezoneHandler implements ICommandHandler<UpdateUserTimezone, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserTimezone): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    this.usersService.updateTimezone(user, nullOr(dto.timezone, user.timezone));
    return true;
  }
}
