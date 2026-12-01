import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const BUILD_NUMBER =
  process.env.PANTEON_BUILD_NUMBER ?? process.env.GITHUB_RUN_NUMBER;
const SOURCE_SHA = process.env.PANTEON_SOURCE_SHA ?? process.env.GITHUB_SHA;
const IS_CI = process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true";

if ((BUILD_NUMBER === undefined) !== (SOURCE_SHA === undefined)) {
  throw new Error("Build number and source SHA must be supplied together.");
}
if (IS_CI && BUILD_NUMBER === undefined) {
  throw new Error("CI builds require a build number and source SHA.");
}
if (BUILD_NUMBER !== undefined && !/^[1-9]\d*$/.test(BUILD_NUMBER)) {
  throw new Error("Build number must be a positive integer without leading zeros.");
}
if (SOURCE_SHA !== undefined && !/^[a-f0-9]{40}$/.test(SOURCE_SHA)) {
  throw new Error("Source SHA must be a full lowercase Git commit SHA.");
}

const METADATA =
  JSON.stringify(
    {
      version: `0.0.0-dev.${BUILD_NUMBER ?? "0"}`,
      sourceSha: SOURCE_SHA ?? "local",
    },
    null,
    2,
  ) + "\n";
const OUTPUTS =
  process.argv[2] === "--apps"
    ? [
        "apps/gateway/src/build-metadata.json",
        "apps/web/public/build-metadata.json",
        "apps/mobile/public/build-metadata.json",
      ]
    : process.argv.slice(2);

if (OUTPUTS.length) {
  for (const output of OUTPUTS) {
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, METADATA);
  }
} else {
  process.stdout.write(METADATA);
}
