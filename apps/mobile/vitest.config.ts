import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@panteon/mobile": "/src" },
  },
  test: {
    globals: true,
    environment: "jsdom",
  },
});
