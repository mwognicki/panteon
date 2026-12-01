import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { IUpdateUserPassword } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserPasswordDto extends IUpdateUserPassword {
  newPasswordConfirmation: string;
}

export class UpdateUserPassword extends Operation<IUpdateUserPasswordDto> {}

@CommandHandler(UpdateUserPassword)
export class UpdateUserPasswordHandler implements ICommandHandler<UpdateUserPassword, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserPassword): Promise<true> {
    if (dto.newPasswordConfirmation !== dto.newPassword) {
      throw new Error("Passwords do not match");
    }
    const user = await this.usersService.getById(ContextUtils.user().id);
    await this.usersService.updatePassword(user, dto.currentPassword, dto.newPassword);
    return true;
  }
}
