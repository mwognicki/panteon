import { fileURLToPath } from "node:url";

import dts from "unplugin-dts/vite";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2022",
    rolldownOptions: {
      external: ["libsodium-wrappers-sumo"],
    },
    lib: {
      entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
    },
  },
  plugins: [
    dts({
      tsconfigPath: fileURLToPath(new URL("./tsconfig.build.json", import.meta.url)),
      bundleTypes: true,
      outDirs: [
        { dir: "dist", moduleFormat: "esm" },
        { dir: "dist", moduleFormat: "cjs" },
      ],
    }),
  ],
});
