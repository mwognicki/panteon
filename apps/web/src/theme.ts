import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

export const system = createSystem(
  defaultConfig,
  defineConfig({
    theme: {
      tokens: {
        fonts: {
          body: { value: '"Google Sans", system-ui, sans-serif' },
          heading: { value: '"Google Sans", system-ui, sans-serif' },
        },
      },
    },
  }),
);
