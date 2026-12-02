import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import type { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";
import { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import { SkipUnitOfWork } from "@panteon/gateway/infrastructure/unit-of-work/decorators/skip-unit-of-work.decorator";
import type { Response } from "express";

@Controller("health")
@SkipUnitOfWork(true)
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  health(@Res({ passthrough: true }) response: Response): Promise<HealthStatusDto> {
    return this.respond(this.healthService.check(), response);
  }

  @Get("ready")
  ready(@Res({ passthrough: true }) response: Response): Promise<HealthStatusDto> {
    return this.respond(this.healthService.check(), response);
  }

  @Get("live")
  live(@Res({ passthrough: true }) response: Response): Promise<HealthStatusDto> {
    return this.respond(this.healthService.live(), response);
  }

  private async respond(
    result: Promise<HealthStatusDto>,
    response: Response,
  ): Promise<HealthStatusDto> {
    const health = await result;
    response.setHeader("Cache-Control", "no-store");
    response.status(
      health.status === "ok" || health.status === "degraded"
        ? HttpStatus.OK
        : HttpStatus.SERVICE_UNAVAILABLE,
    );
    return health;
  }
}
