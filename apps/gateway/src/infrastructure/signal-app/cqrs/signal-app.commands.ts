import { RegisterSignalAppAccountHandler } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/register-signal-app-account";
import { SetSignalAppSendingEnabledHandler } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/set-signal-app-sending-enabled";
import { VerifySignalAppAccountHandler } from "@panteon/gateway/infrastructure/signal-app/cqrs/commands/verify-signal-app-account";

export const SignalAppCommands = [
  RegisterSignalAppAccountHandler,
  VerifySignalAppAccountHandler,
  SetSignalAppSendingEnabledHandler,
];
