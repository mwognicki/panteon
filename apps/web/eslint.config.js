import config from "@panteon/eslint-config/react";

export default [
  {
    ignores: ["dist/**", ".output/**", ".nitro/**", "routeTree.gen.ts", "src/generated/**"],
  },
  ...config,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        project: null,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
];
