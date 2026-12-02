import type { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { HealthObjectResolver } from "@panteon/gateway/infrastructure/health/graphql/resolvers/health-object.resolver";
import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { UnitOfWorkInterceptor } from "@panteon/gateway/infrastructure/unit-of-work/interceptors/unit-of-work.interceptor";
import type { UnitOfWorkService } from "@panteon/gateway/infrastructure/unit-of-work/services/unit-of-work.service";
import { of } from "rxjs";
import { describe, expect, it, vi } from "vitest";

describe("UnitOfWorkInterceptor transaction boundary", () => {
  it.each([
    { type: HealthController, handler: HealthController.prototype.health, name: "REST health" },
    { type: HealthController, handler: HealthController.prototype.ready, name: "REST readiness" },
    { type: HealthController, handler: HealthController.prototype.live, name: "REST liveness" },
    {
      type: HealthObjectResolver,
      handler: HealthObjectResolver.prototype.health,
      name: "GraphQL health",
    },
  ])(
    "keeps $name independent of database transactions",
    ({ type, handler }) => {
      const work = { run: vi.fn() };
      const interceptor = new UnitOfWorkInterceptor(work as unknown as UnitOfWorkService, new Reflector());
      const context = {
        getClass: () => type,
        getHandler: () => handler,
      };
      const output = of("health");
      const next = { handle: vi.fn(() => output) };

      expect(interceptor.intercept(context as unknown as ExecutionContext, next)).toBe(output);
      expect(work.run).not.toHaveBeenCalled();
    },
  );

  it("preserves transactions for ordinary handlers", () => {
    class ApplicationController {
      handle() {}
    }
    const output = of("application");
    const work = { run: vi.fn(() => output) };
    const interceptor = new UnitOfWorkInterceptor(work as unknown as UnitOfWorkService, new Reflector());
    const context = {
      getClass: () => ApplicationController,
      getHandler: () => ApplicationController.prototype.handle,
    };
    const next = { handle: vi.fn() };

    expect(interceptor.intercept(context as unknown as ExecutionContext, next)).toBe(output);
    expect(work.run).toHaveBeenCalledWith(next);
    expect(next.handle).not.toHaveBeenCalled();
  });
});
