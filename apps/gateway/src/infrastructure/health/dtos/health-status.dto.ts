import type { HealthCheckStatus } from "@nestjs/terminus";
import { HealthChecksDto } from "@panteon/gateway/infrastructure/health/dtos/health-checks.dto";
import { Expose, Type } from "class-transformer";

export class HealthStatusDto {
  @Expose()
  status: HealthCheckStatus;

  @Expose()
  @Type(() => HealthChecksDto)
  info?: HealthChecksDto;

  @Expose()
  @Type(() => HealthChecksDto)
  error?: HealthChecksDto;

  @Expose()
  @Type(() => HealthChecksDto)
  details: HealthChecksDto;
}
