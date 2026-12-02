import { BuildInfoObjectResolver } from "@panteon/gateway/infrastructure/health/graphql/resolvers/build-info-object.resolver";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@panteon/gateway/build-metadata.json", () => ({
  default: {
    version: "0.0.0-dev.42",
    sourceSha: "0123456789abcdef0123456789abcdef01234567",
  },
}));

describe("BuildInfoObjectResolver", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the embedded build identity regardless of runtime metadata variables", () => {
    vi.stubEnv("PANTEON_BUILD_NUMBER", "99");
    vi.stubEnv("PANTEON_SOURCE_SHA", "ffffffffffffffffffffffffffffffffffffffff");

    expect(new BuildInfoObjectResolver().buildInfo()).toEqual({
      version: "0.0.0-dev.42",
      sourceSha: "0123456789abcdef0123456789abcdef01234567",
    });
  });
});
