import { env } from "node:process";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

import {
  consumeBrowserArtifacts,
  failureNodeOutcomes,
  produceNodeArtifacts,
  referenceNodeOutcomes,
} from "./tests/node/interoperability.ts";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          test: {
            name: "node",
            environment: "node",
            include: ["src/**/*.spec.ts", "tests/node/**/*.spec.ts"],
          },
        },
        {
          test: {
            name: "browser",
            include: ["src/**/*.spec.ts", "tests/browser/**/*.spec.ts"],
            testTimeout: 30000,
            browser: {
              commands: {
                produceNodeArtifacts: async () => produceNodeArtifacts(),
                consumeBrowserArtifacts: async (
                  _context,
                  artifacts: Parameters<typeof consumeBrowserArtifacts>[0],
                ) => consumeBrowserArtifacts(artifacts),
                referenceNodeOutcomes: async () => referenceNodeOutcomes(),
                failureNodeOutcomes: async () => failureNodeOutcomes(),
              },
              enabled: true,
              headless: true,
              screenshotFailures: false,
              provider: playwright(
                env.PLAYWRIGHT_WS_ENDPOINT
                  ? { connectOptions: { wsEndpoint: env.PLAYWRIGHT_WS_ENDPOINT } }
                  : {},
              ),
              instances: [
                { browser: "chromium", name: "chromium" },
                { browser: "webkit", name: "webkit" },
              ],
            },
          },
        },
      ],
    },
  }),
);
