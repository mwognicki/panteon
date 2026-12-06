import { OptInSignalHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/opt-in-signal";
import { OptOutSignalHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/opt-out-signal";
import { RegisterSignalAccountHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/register-signal-account";
import { VerifySignalAccountHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/verify-signal-account";

export const SignalCommands = [
  RegisterSignalAccountHandler,
  VerifySignalAccountHandler,
  OptInSignalHandler,
  OptOutSignalHandler,
];
