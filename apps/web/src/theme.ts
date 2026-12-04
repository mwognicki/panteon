import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

export const system = createSystem(
  defaultConfig,
  defineConfig({
    globalCss: {
      body: { bg: "app.canvas", color: "app.ink" },
      html: { colorScheme: "light" },
    },
    theme: {
      semanticTokens: {
        colors: {
          app: {
            canvas: { value: "#faf9fc" },
            surface: { value: "#ffffff" },
            ink: { value: "#2d253b" },
            muted: { value: "#726a7e" },
            border: { value: "#e9e4ef" },
            accent: { value: "#60427e" },
            tint: { value: "#f2ecfa" },
          },
          purple: {
            solid: { value: "{colors.app.accent}" },
            fg: { value: "{colors.app.accent}" },
            focusRing: { value: "#9475b2" },
          },
        },
      },
      tokens: {
        fonts: {
          body: { value: '"Google Sans", system-ui, sans-serif' },
          heading: { value: '"Google Sans", system-ui, sans-serif' },
        },
      },
    },
  }),
);
