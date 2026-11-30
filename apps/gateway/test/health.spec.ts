import { HealthController } from "@panteon/gateway/infrastructure/health/health.controller";
import { HealthResolver } from "@panteon/gateway/infrastructure/health/health.resolver";
import { Test } from "@nestjs/testing";
import { expect, it } from "vitest";

it("returns ok from REST health endpoint", async () => {
  const module = await Test.createTestingModule({
    controllers: [HealthController],
  }).compile();

  const controller = module.get(HealthController);
  expect(controller.health()).toEqual({ status: "ok" });

  await module.close();
});

it("returns true from GraphQL health resolver", async () => {
  const module = await Test.createTestingModule({
    providers: [HealthResolver],
  }).compile();

  const resolver = module.get(HealthResolver);
  expect(resolver.health()).toBe(true);

  await module.close();
});
