import { UpdateUserHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { UpdateUserCountryHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-country";
import { UpdateUserEmailHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { UpdateUserLanguageHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-language";
import { UpdateUserPasswordHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";
import { UpdateUserSignalAppIdentifierHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-signal-app-identifier";
import { UpdateUserTimezoneHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-timezone";

export const UsersCommands = [
  UpdateUserPasswordHandler,
  UpdateUserEmailHandler,
  UpdateUserLanguageHandler,
  UpdateUserCountryHandler,
  UpdateUserSignalAppIdentifierHandler,
  UpdateUserTimezoneHandler,
  UpdateUserHandler,
];
