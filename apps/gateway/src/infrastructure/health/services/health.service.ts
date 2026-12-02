import { Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import type { HealthCheckResult, HealthIndicatorFunction } from "@nestjs/terminus";
import {
  HealthCheckService,
  HealthIndicatorService,
  MikroOrmHealthIndicator,
} from "@nestjs/terminus";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import type { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";
import {
  toHealthConnectionDto,
  toHealthStatusDto,
} from "@panteon/gateway/infrastructure/health/mappers/health.mapper";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";
import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

@Injectable()
export class HealthService {
  constructor(
    private readonly health: HealthCheckService,
    private readonly postgres: MikroOrmHealthIndicator,
    private readonly indicators: HealthIndicatorService,
    private readonly queue: ValRedService,
    @Inject(postgresConfig.KEY) private readonly databaseConfig: ConfigType<typeof postgresConfig>,
    @Inject(valRedConfig.KEY) private readonly queueConfig: IValRedConfig,
  ) {}

  check(): Promise<HealthStatusDto> {
    return this.run([
      () =>
        this.postgres
          .pingCheck("postgres")
          .withTimeout(1000)
          .withData({
            connection: toHealthConnectionDto({
              database: this.databaseConfig.database,
              host: this.databaseConfig.host,
              port: this.databaseConfig.port,
              tls: this.databaseConfig.driverOptions.ssl,
            }),
          })
          .withFailureData({ message: "PostgreSQL connection unavailable" }),
      () => this.checkQueue(),
    ]);
  }

  live(): Promise<HealthStatusDto> {
    return this.run([]);
  }

  private checkQueue() {
    const indicator = this.indicators.check("queue");
    const configurationStatus = this.queue.getConfigurationStatus();
    const data = {
      configurationStatus,
      connection: toHealthConnectionDto(this.queueConfig),
    };
    if (configurationStatus === "unconfigured") return indicator.up(data);
    if (configurationStatus === "invalid") {
      return indicator.down({ ...data, message: "Queue connection configuration is invalid" });
    }
    return indicator
      .attempt(async () => {
        if (!(await this.queue.ping())) throw new Error("Queue connection unavailable");
      })
      .withTimeout(1000)
      .withData(data)
      .withFailureData({ message: "Queue connection unavailable" });
  }

  private async run(indicators: HealthIndicatorFunction[]): Promise<HealthStatusDto> {
    try {
      return toHealthStatusDto(await this.health.check(indicators));
    } catch (error) {
      if (!(error instanceof ServiceUnavailableException)) throw error;
      return toHealthStatusDto(error.getResponse() as HealthCheckResult);
    }
  }
}
