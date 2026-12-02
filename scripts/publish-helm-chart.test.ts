import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

function publish(version: string, httpStatus = "404") {
  const directory = mkdtempSync(join(tmpdir(), "panteon-chart-publication-"));
  const log = join(directory, "calls.jsonl");
  writeFileSync(log, "");
  for (const tool of ["helm", "curl"]) {
    writeFileSync(join(directory, tool), `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync(process.env.CALL_LOG, JSON.stringify({ tool: "${tool}", args }) + "\\n");
if ("${tool}" === "curl") process.stdout.write(process.env.HTTP_STATUS);
if ("${tool}" === "helm" && args[0] === "show") {
  process.stdout.write("name: panteon\\nversion: 0.0.0-dev.0\\nappVersion: 0.0.0-dev.0\\n");
}
`, { mode: 0o755 });
  }
  try {
    const result = spawnSync("bash", ["scripts/publish-helm-chart.sh",
      "infra/charts/panteon", "oci://registry.example.test/owner/charts", version], {
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${directory}:${process.env.PATH}`,
        CALL_LOG: log,
        HTTP_STATUS: httpStatus,
        REGISTRY_BEARER_TOKEN: "",
        REGISTRY_SCHEME: "https",
        GITHUB_STEP_SUMMARY: "",
      },
    });
    const calls = readFileSync(log, "utf8").split("\n").filter(Boolean).map(
      (line) => JSON.parse(line) as { tool: string; args: string[] },
    );
    return { result, calls };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe("chart publication", () => {
  it("stamps chart version and appVersion with the shared delivery identity", () => {
    const { result, calls } = publish("0.0.0-dev.42");
    assert.equal(result.status, 0, result.stderr);
    const request = calls.find((call) => call.tool === "curl")!;
    assert.equal(request.args.at(-1),
      "https://registry.example.test/v2/owner/charts/panteon/manifests/0.0.0-dev.42");
    const packaging = calls.find((call) => call.args[0] === "package")!;
    assert.deepEqual(packaging.args.slice(0, 6), ["package", "infra/charts/panteon",
      "--version", "0.0.0-dev.42", "--app-version", "0.0.0-dev.42"]);
    const push = calls.find((call) => call.args[0] === "push")!;
    assert.match(push.args[1], /panteon-0\.0\.0-dev\.42\.tgz$/);
  });

  it("rejects stable versions and local placeholders before publication", () => {
    for (const version of ["0.2.0", "0.0.0-dev.0", "0.0.0-dev.01"]) {
      const { result, calls } = publish(version);
      assert.notEqual(result.status, 0);
      assert.deepEqual(calls, []);
    }
  });

  it("preserves immutable versions and stops on registry permission errors", () => {
    for (const status of ["200", "403"]) {
      const { result, calls } = publish("0.0.0-dev.42", status);
      assert.notEqual(result.status, 0);
      assert.equal(calls.some((call) => ["package", "push"].includes(call.args[0])), false);
    }
  });
});
