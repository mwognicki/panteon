import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { IPostgresConnectionConfig } from "@panteon/gateway/config/postgres.types";
import type { IValRedConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

@Injectable()
export class HealthService {
  constructor(private readonly configService: ConfigService) {}

  private get postgresConfig(): IPostgresConnectionConfig | undefined {
    return this.configService.get<IPostgresConnectionConfig>("postgres");
  }

  private get valRedConfig(): IValRedConfig | undefined {
    return this.configService.get<IValRedConfig>("val-red");
  }
}
