import { HealthCheckDto } from "@panteon/gateway/infrastructure/health/dtos/health-check.dto";
import { Expose, Type } from "class-transformer";

export class HealthChecksDto {
  @Expose()
  @Type(() => HealthCheckDto)
  postgres?: HealthCheckDto;

  @Expose()
  @Type(() => HealthCheckDto)
  queue?: HealthCheckDto;
}
