import type { HealthIndicatorStatus } from "@nestjs/terminus";
import { HealthConnectionDto } from "@panteon/gateway/infrastructure/health/dtos/health-connection.dto";
import type { TValRedConfigurationStatus } from "@panteon/gateway/infrastructure/val-red/val-red.types";
import { Expose, Type } from "class-transformer";

export class HealthCheckDto {
  @Expose()
  status: HealthIndicatorStatus;

  @Expose()
  configurationStatus?: TValRedConfigurationStatus;

  @Expose()
  @Type(() => HealthConnectionDto)
  connection?: HealthConnectionDto;

  @Expose()
  message?: string;
}
