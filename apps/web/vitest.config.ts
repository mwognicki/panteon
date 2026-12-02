import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@panteon/web": "/src" },
  },
  test: {
    globals: true,
    environment: "jsdom",
    passWithNoTests: true,
  },
});
