import { lingui } from "@lingui/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    lingui({ macroTransform: true, failOnMissing: false, failOnCompileError: true }),
  ],
  resolve: {
    alias: { "@panteon/mobile": "/src" },
  },
});
