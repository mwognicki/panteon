import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import type { IUpdateUserLanguage } from "@panteon/gateway/app/users/users.types";
import { Operation } from "@panteon/gateway/shared/cqrs/operation";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export interface IUpdateUserLanguageDto extends Omit<IUpdateUserLanguage, "preferred"> {
  preference?: IUpdateUserLanguage["preferred"];
}

export class UpdateUserLanguage extends Operation<IUpdateUserLanguageDto> {}

@CommandHandler(UpdateUserLanguage)
export class UpdateUserLanguageHandler implements ICommandHandler<UpdateUserLanguage, true> {
  constructor(private readonly usersService: UsersService) {}

  async execute({ dto }: UpdateUserLanguage): Promise<true> {
    const user = await this.usersService.getById(ContextUtils.user().id);
    this.usersService.updateLanguage(user, {
      browser: dto.browser,
      preferred: dto.preference,
    });
    return true;
  }
}
