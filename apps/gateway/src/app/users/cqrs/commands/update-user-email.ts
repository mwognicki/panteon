import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { IUpdateUserEmail } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserEmailDto extends IUpdateUserEmail {}

export class UpdateUserEmail extends Operation<IUpdateUserEmailDto> {}

@CommandHandler(UpdateUserEmail)
export class UpdateUserEmailHandler implements ICommandHandler<UpdateUserEmail, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserEmail): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    if (user.email === dto.email) {
      throw new Error(`E-mails are identical`);
    }
    this.usersService.updateEmail(user, dto.email);
    return true;
  }
}
