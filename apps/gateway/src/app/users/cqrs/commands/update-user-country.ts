import type { ICommandHandler } from "@nestjs/cqrs";
import { CommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type { IUpdateUserCountry } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserCountryDto extends IUpdateUserCountry {}

export class UpdateUserCountry extends Operation<IUpdateUserCountryDto> {}

@CommandHandler(UpdateUserCountry)
export class UpdateUserCountryHandler implements ICommandHandler<UpdateUserCountry, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserCountry): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    this.usersService.updateCountry(user, dto);
    return true;
  }
}
