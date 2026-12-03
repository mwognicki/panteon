import { env } from "node:process";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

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
            include: ["tests/node/**/*.spec.ts"],
          },
        },
        {
          test: {
            name: "browser",
            include: ["tests/browser/**/*.spec.ts"],
            browser: {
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
