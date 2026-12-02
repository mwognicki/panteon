import type { HealthCheckStatus } from "@nestjs/terminus";
import { HealthStatusDto } from "@panteon/gateway/infrastructure/health/dtos/health-status.dto";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import type { HealthService } from "@panteon/gateway/infrastructure/health/services/health.service";
import type { Response } from "express";
import { describe, expect, it, vi } from "vitest";

describe("REST health status codes", () => {
  it.each([
    { status: "ok", code: 200 },
    { status: "error", code: 503 },
    { status: "shutting_down", code: 503 },
  ] satisfies { status: HealthCheckStatus; code: number }[])(
    "returns $code and a DTO for $status on health and readiness",
    async ({ status, code }) => {
      const result = Object.assign(new HealthStatusDto(), { status });
      const health = { check: vi.fn().mockResolvedValue(result) };
      const controller = new HealthController(health as unknown as HealthService);
      const response = { setHeader: vi.fn(), status: vi.fn() };

      expect(await controller.health(response as unknown as Response)).toBe(result);
      expect(await controller.ready(response as unknown as Response)).toBe(result);
      expect(response.status).toHaveBeenNthCalledWith(1, code);
      expect(response.status).toHaveBeenNthCalledWith(2, code);
      expect(response.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
    },
  );
});
