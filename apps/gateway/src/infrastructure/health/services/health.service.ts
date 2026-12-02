import { Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import { ConfigService } from "@nestjs/config";
import type postgresConfig from "@panteon/gateway/config/postgres.config";
import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

@Injectable()
export class HealthService {
  constructor(private readonly config: ConfigService) {}

  private getPostgresConfig(): ConfigType<typeof postgresConfig> | undefined {
    return this.config.get<ConfigType<typeof postgresConfig>>("postgres");
  }

  private getValRedConfig(): IValRedConfig | undefined {
    return this.config.get<IValRedConfig>("val-red");
  }
}
