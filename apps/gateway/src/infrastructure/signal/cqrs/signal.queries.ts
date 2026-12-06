import { GetSignalDiagnosticsHandler } from "@panteon/gateway/infrastructure/signal/cqrs/queries/get-signal-diagnostics";
import { GetSignalStatusHandler } from "@panteon/gateway/infrastructure/signal/cqrs/queries/get-signal-status";

export const SignalQueries = [GetSignalStatusHandler, GetSignalDiagnosticsHandler];
