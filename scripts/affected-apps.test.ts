import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { compareEvent, selectAffectedApps, selectChart } from "./affected-apps.ts";
import type { IWorkspace } from "./affected-apps.types";

const WORKSPACES: IWorkspace[] = [
  { name: "gateway", directory: "apps/gateway", dependencies: ["gateway-lib"] },
  { name: "web", directory: "apps/web", dependencies: ["web-lib"] },
  { name: "mobile", directory: "apps/mobile", dependencies: ["mobile-lib"] },
  { name: "docs", directory: "apps/docs", dependencies: [] },
  { name: "common", directory: "packages/common", dependencies: [] },
  { name: "rejewski", directory: "packages/rejewski", dependencies: ["crypto-lib"] },
  { name: "crypto-lib", directory: "packages/crypto-lib", dependencies: ["common"] },
  { name: "gateway-lib", directory: "packages/gateway-lib", dependencies: ["common"] },
  { name: "web-lib", directory: "packages/web-lib", dependencies: ["common"] },
  { name: "mobile-lib", directory: "packages/mobile-lib", dependencies: [] },
];
const NONE = { gatewayTests: false, rejewskiTests: false, images: [] };
const ALL = { gatewayTests: true, rejewskiTests: true, images: ["gateway", "web"] };

describe("selectAffectedApps", () => {
  it("selects Rejewski checks for its implementation, tests, fixtures and tooling", () => {
    for (const file of [
      "packages/rejewski/src/vault/vault.service.ts",
      "packages/rejewski/src/vault/vault.service.spec.ts",
      "packages/rejewski/tests/fixtures/vault.json",
      "packages/rejewski/vite.config.ts",
      "packages/rejewski/package.json",
    ]) {
      assert.deepEqual(selectAffectedApps([file], WORKSPACES), {
        gatewayTests: false,
        rejewskiTests: true,
        images: [],
      });
    }
  });

  it("selects Rejewski checks when one of its workspace dependencies changes", () => {
    assert.deepEqual(selectAffectedApps(["packages/crypto-lib/index.ts"], WORKSPACES), {
      gatewayTests: false,
      rejewskiTests: true,
      images: [],
    });
  });

  it("selects only Rejewski checks when its workflow changes", () => {
    assert.deepEqual(selectAffectedApps([".github/workflows/rejewski-tests.yml"], WORKSPACES), {
      gatewayTests: false,
      rejewskiTests: true,
      images: [],
    });
  });

  it("skips README, guidance, and documentation-only changes", () => {
    assert.deepEqual(
      selectAffectedApps(
        [
          "README.md",
          "apps/gateway/README.md",
          ".github/workflows/AGENTS.md",
          "docs/technical/README.md",
          "apps/docs/package.json",
          "apps/docs/src/theme.css",
        ],
        WORKSPACES,
      ),
      NONE,
    );
  });

  it("skips unrelated applications for mobile source and mobile-only dependencies", () => {
    assert.deepEqual(
      selectAffectedApps(
        ["apps/mobile/src/routes/index.tsx", "packages/mobile-lib/index.ts"],
        WORKSPACES,
      ),
      NONE,
    );
  });

  it("publishes only web for isolated web changes", () => {
    assert.deepEqual(selectAffectedApps(["apps/web/src/routes/index.tsx"], WORKSPACES), {
      gatewayTests: false,
      rejewskiTests: false,
      images: ["web"],
    });
  });

  it("tests and publishes only gateway for gateway source changes", () => {
    assert.deepEqual(selectAffectedApps(["apps/gateway/src/main.ts"], WORKSPACES), {
      gatewayTests: true,
      rejewskiTests: false,
      images: ["gateway"],
    });
  });

  it("runs tests without rebuilding images for gateway test changes", () => {
    for (const file of [
      "apps/gateway/src/example.spec.ts",
      "apps/gateway/test/setup.ts",
      "apps/gateway/vitest.config.mts",
      "apps/gateway/tsconfig.test.json",
    ]) {
      assert.deepEqual(selectAffectedApps([file], WORKSPACES), {
        gatewayTests: true,
        rejewskiTests: false,
        images: [],
      });
    }
  });

  it("publishes gateway without running unit tests for its Dockerfile", () => {
    assert.deepEqual(selectAffectedApps(["apps/gateway/Dockerfile"], WORKSPACES), {
      gatewayTests: false,
      rejewskiTests: false,
      images: ["gateway"],
    });
  });

  it("follows transitive workspace dependencies", () => {
    assert.deepEqual(selectAffectedApps(["packages/common/index.ts"], WORKSPACES), ALL);
    assert.deepEqual(selectAffectedApps(["packages/gateway-lib/index.ts"], WORKSPACES), {
      gatewayTests: true,
      rejewskiTests: false,
      images: ["gateway"],
    });
  });

  it("handles dependency cycles without looping", () => {
    const cyclic = WORKSPACES.map((workspace) =>
      workspace.name === "common" ? { ...workspace, dependencies: ["gateway-lib"] } : workspace,
    );
    assert.deepEqual(selectAffectedApps(["packages/common/index.ts"], cyclic), ALL);
  });

  it("selects everything for shared resolution and root configuration changes", () => {
    for (const file of [
      "pnpm-lock.yaml",
      "package.json",
      "pnpm-workspace.yaml",
      "turbo.json",
      ".npmrc",
      "patches/dependency.patch",
    ]) {
      assert.deepEqual(selectAffectedApps([file], WORKSPACES), ALL);
    }
  });

  it("scopes workflow and metadata changes to their consumers", () => {
    assert.deepEqual(selectAffectedApps([".github/workflows/gateway-tests.yml"], WORKSPACES), {
      gatewayTests: true,
      rejewskiTests: false,
      images: [],
    });
    for (const file of [
      ".github/workflows/publish-images.yml",
      ".dockerignore",
      "scripts/build-metadata.ts",
    ]) {
      assert.deepEqual(selectAffectedApps([file], WORKSPACES), {
        gatewayTests: false,
        rejewskiTests: false,
        images: ["gateway", "web"],
      });
    }
    assert.deepEqual(selectAffectedApps([".github/workflows/deploy-docs.yml"], WORKSPACES), NONE);
  });

  it("selects everything when changing the detector or removing an unknown package", () => {
    for (const file of [
      "scripts/affected-apps.ts",
      "scripts/affected-apps.test.ts",
      "scripts/affected-apps.types.ts",
      "packages/deleted/package.json",
    ]) {
      assert.deepEqual(selectAffectedApps([file], WORKSPACES), ALL);
    }
  });

  it("accounts for both sides of moves and deleted source files", () => {
    assert.deepEqual(
      selectAffectedApps(["apps/gateway/src/old.ts", "apps/web/src/new.ts"], WORKSPACES),
      { gatewayTests: true, rejewskiTests: false, images: ["gateway", "web"] },
    );
  });

  it("distinguishes no changes from an unavailable comparison", () => {
    assert.deepEqual(selectAffectedApps([], WORKSPACES), NONE);
    assert.deepEqual(selectAffectedApps(undefined, WORKSPACES), ALL);
  });

  it("keeps deployment and chart-publication changes out of application builds", () => {
    assert.deepEqual(
      selectAffectedApps(
        [
          "infra/docker-compose/docker-compose.yaml",
          "infra/charts/panteon/values.yaml",
          "scripts/publish-helm-chart.sh",
        ],
        WORKSPACES,
      ),
      NONE,
    );
  });
});

describe("selectChart", () => {
  it("delivers a matching chart whenever application images are delivered", () => {
    assert.equal(selectChart(["apps/gateway/src/main.ts"], ["gateway"]), true);
  });

  it("selects chart inputs and publication rules without requiring image rebuilds", () => {
    for (const file of ["infra/charts/panteon/values.yaml", "scripts/publish-helm-chart.sh"]) {
      assert.equal(selectChart([file], []), true);
    }
  });

  it("skips documentation, Compose, and unrelated changes", () => {
    assert.equal(
      selectChart(
        [
          "apps/docs/content/deployment/helm.mdx",
          "infra/charts/panteon/AGENTS.md",
          "infra/docker-compose/docker-compose.yaml",
        ],
        [],
      ),
      false,
    );
    assert.equal(selectChart([], []), false);
  });

  it("selects the chart when the comparison is unavailable or manually forced", () => {
    assert.equal(selectChart(undefined, []), true);
  });
});

describe("compareEvent", () => {
  it("forces selection on manual dispatch and initial pushes", () => {
    assert.equal(compareEvent("workflow_dispatch", {}), undefined);
    assert.equal(
      compareEvent("push", { before: "0".repeat(40), after: "a".repeat(40) }),
      undefined,
    );
  });

  it("falls back conservatively for incomplete event data", () => {
    assert.equal(compareEvent("pull_request", {}), undefined);
    assert.equal(compareEvent("push", { before: "not-a-sha", after: "a".repeat(40) }), undefined);
  });

  it("rejects unsupported event types", () => {
    assert.throws(() => compareEvent("schedule", {}), /Unsupported event/);
  });
});
