import { UpdateUserHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user";
import { UpdateUserEmailHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-email";
import { UpdateUserLocalizationHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-localization";
import { UpdateUserPasswordHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-password";
import { UpdateUserSignalAppIdentifierHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-signal-app-identifier";
import { UpdateUserTimezoneHandler } from "@panteon/gateway/app/users/cqrs/commands/update-user-timezone";

export const UsersCommands = [
  UpdateUserPasswordHandler,
  UpdateUserEmailHandler,
  UpdateUserLocalizationHandler,
  UpdateUserSignalAppIdentifierHandler,
  UpdateUserTimezoneHandler,
  UpdateUserHandler,
];
