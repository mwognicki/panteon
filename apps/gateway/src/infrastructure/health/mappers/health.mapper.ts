import type { HealthCheckResult } from "@nestjs/terminus";
import { HealthConnectionDto } from "@panteon/gateway/infrastructure/health/dtos/health-connection.dto";
import { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";
import type { IHealthConnectionSettings } from "@panteon/gateway/infrastructure/health/types/health.types";
import { plainToInstance } from "class-transformer";

export function toHealthStatusDto(result: HealthCheckResult): HealthStatusDto {
  return plainToInstance(HealthStatusDto, result, { excludeExtraneousValues: true });
}

export function toHealthConnectionDto(settings: IHealthConnectionSettings): HealthConnectionDto {
  const connection = new HealthConnectionDto();
  // Host fields must not turn a misplaced connection URL into credential disclosure.
  if (settings.host && /^[a-zA-Z0-9_.:[\]%-]+$/.test(settings.host)) {
    connection.host = settings.host;
  }
  const port = Number(settings.port);
  if (Number.isInteger(port) && port > 0 && port <= 65535) connection.port = port;
  if (settings.database !== undefined && settings.database !== "") {
    connection.database = String(settings.database);
  }
  if (settings.tls === true || settings.tls === "true") connection.tls = true;
  if (settings.tls === false || settings.tls === "false") connection.tls = false;
  return connection;
}
