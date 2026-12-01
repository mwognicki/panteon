import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export class GetMe {}

@QueryHandler(GetMe)
export class GetMeHandler implements IQueryHandler<GetMe, UserEntity> {
  constructor(private readonly usersService: UsersService) {}

  async execute() {
    return this.usersService.getById(ContextUtils.user().id);
  }
}
