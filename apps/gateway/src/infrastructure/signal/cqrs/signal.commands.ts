import { RegisterSignalAccountHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/register-signal-account";
import { VerifySignalAccountHandler } from "@panteon/gateway/infrastructure/signal/cqrs/commands/verify-signal-account";

export const SignalCommands = [RegisterSignalAccountHandler, VerifySignalAccountHandler];
