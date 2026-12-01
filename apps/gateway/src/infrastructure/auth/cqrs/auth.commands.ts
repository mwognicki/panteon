import { LoginWithPasswordHandler } from "@panteon/gateway/infrastructure/auth/cqrs/commands/login-with-password";
import { RefreshAccessTokenHandler } from "@panteon/gateway/infrastructure/auth/cqrs/commands/refresh-access-token";

export const AuthCommands = [LoginWithPasswordHandler, RefreshAccessTokenHandler];
