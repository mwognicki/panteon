import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

export const system = createSystem(
  defaultConfig,
  defineConfig({
    theme: {
      tokens: {
        fonts: {
          body: { value: "system-ui, sans-serif" },
          heading: { value: "system-ui, sans-serif" },
        },
      },
    },
  }),
);
