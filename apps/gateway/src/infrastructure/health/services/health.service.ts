import { Injectable } from "@nestjs/common";
import { ValRedService } from "@panteon/gateway/infrastructure/val-red/services/val-red.service";
import type { IValRedSafeConfig } from "@panteon/gateway/infrastructure/val-red/val-red.types";

@Injectable()
export class HealthService {
  constructor(private readonly valRedService: ValRedService) {}

  private get valRedConfig(): IValRedSafeConfig | undefined {
    return this.valRedService.safeConfig;
  }
}
