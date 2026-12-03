import { env } from "node:process";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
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
});
