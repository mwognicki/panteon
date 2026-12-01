import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { IUpdateUser } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";
import { nullMap } from "@panteon/gateway/shared/utils/null.utils";

/**
 * @llm
 * This is deliberately separate from updating user email because these probably would become separate flows in the future.
 */

export interface IUpdateUserDto extends IUpdateUser {}

export class UpdateUser extends Operation<IUpdateUserDto> {}

@CommandHandler(UpdateUser)
export class UpdateUserHandler implements ICommandHandler<UpdateUser, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUser): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);

    this.usersService.update(user, nullMap(dto, user));
    return true;
  }
}
