import { lingui } from "@lingui/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [lingui({ macroTransform: true, failOnMissing: false, failOnCompileError: true })],
  resolve: {
    alias: { "@panteon/mobile": "/src" },
  },
  test: {
    globals: true,
    environment: "jsdom",
  },
});
