import { Injectable } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { expect, it } from "vitest";

@Injectable()
class Dependency {
  readonly value = "test";
}

@Injectable()
class Consumer {
  constructor(readonly dependency: Dependency) {}
}

it("preserves constructor metadata and path aliases in the Vitest transform", async () => {
  const module = await Test.createTestingModule({
    providers: [Dependency, Consumer],
  }).compile();

  try {
    expect(module.get(Consumer).dependency).toBe(module.get(Dependency));
    expect(module.get(Consumer).dependency.value).toBe("test");
  } finally {
    await module.close();
  }
});
