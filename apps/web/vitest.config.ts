import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [lingui({ macroTransform: true, failOnMissing: false, failOnCompileError: true })],
  resolve: {
    alias: [
      {
        find: "@panteon/web/server",
        replacement: fileURLToPath(new URL("./server", import.meta.url)),
      },
      { find: "@panteon/web", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
    ],
  },
  test: {
    globals: true,
    environment: "jsdom",
    passWithNoTests: true,
  },
});
