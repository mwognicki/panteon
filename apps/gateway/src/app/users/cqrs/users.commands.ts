import { UpdateUserHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { UpdateUserEmailHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { UpdateUserPasswordHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";

export const UsersCommands = [UpdateUserPasswordHandler, UpdateUserEmailHandler, UpdateUserHandler];
