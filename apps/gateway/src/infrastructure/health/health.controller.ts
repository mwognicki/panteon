import { Controller, Get } from "@nestjs/common";
import { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";

@Controller("health")
export class HealthController {
  @Get()
  health(): HealthStatusDto {
    return { status: "ok" };
  }
}
