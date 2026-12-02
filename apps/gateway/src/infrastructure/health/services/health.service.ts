import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import postgresConfig from "@panteon/gateway/config/postgres.config";
import valRedConfig from "@panteon/gateway/infrastructure/val-red/config/val-red.config";
import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

@Injectable()
export class HealthService {
  constructor(
    @Inject(postgresConfig.KEY) private readonly postgres: ConfigType<typeof postgresConfig>,
    @Inject(valRedConfig.KEY) private readonly valRed: IValRedConfig,
  ) {}
}
