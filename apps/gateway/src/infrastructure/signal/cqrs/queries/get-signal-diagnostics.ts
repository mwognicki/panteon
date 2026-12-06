import type { IQueryHandler } from "@nestjs/cqrs";
import { QueryHandler } from "@nestjs/cqrs";
import { SignalDiagnosticsService } from "@panteon/gateway/infrastructure/signal/services/signal-diagnostics.service";
import { SignalService } from "@panteon/gateway/infrastructure/signal/services/signal.service";
import type { ISignalDiagnostics } from "@panteon/gateway/infrastructure/signal/types/signal.types";
import { ContextUtils } from "@panteon/gateway/shared/utils/context.utils";

export class GetSignalDiagnostics {}

@QueryHandler(GetSignalDiagnostics)
export class GetSignalDiagnosticsHandler implements IQueryHandler<
  GetSignalDiagnostics,
  ISignalDiagnostics
> {
  constructor(
    private readonly signalService: SignalService,
    private readonly diagnostics: SignalDiagnosticsService,
  ) {}

  async execute(): Promise<ISignalDiagnostics> {
    await this.signalService.assertCanManage(ContextUtils.user().id);
    return this.diagnostics.getDiagnostics();
  }
}
