import { UpdateUserHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { UpdateUserEmailHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { UpdateUserLanguageHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { UpdateUserPasswordHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";

export const UsersCommands = [
  UpdateUserPasswordHandler,
  UpdateUserEmailHandler,
  UpdateUserLanguageHandler,
  UpdateUserHandler,
];
