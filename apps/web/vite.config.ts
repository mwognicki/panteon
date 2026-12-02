import "dotenv/config";

import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const serverDirectory = fileURLToPath(new URL("./server", import.meta.url));

export default defineConfig({
  plugins: [
    tanstackStart(),
    nitro({
      alias: { "@panteon/web/server": serverDirectory },
      preset: "node-server",
      serverDir: "./server",
    }),
    react(),
    lingui({ macroTransform: true, failOnMissing: false, failOnCompileError: true }),
  ],
  resolve: {
    // Match the server scope before the broader client scope.
    alias: [
      { find: "@panteon/web/server", replacement: serverDirectory },
      { find: "@panteon/web", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
    ],
  },
});
