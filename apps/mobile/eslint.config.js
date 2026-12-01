import config from "@panteon/eslint-config/react";

export default [
  { ignores: ["dist/**", "routeTree.gen.ts"] },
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
