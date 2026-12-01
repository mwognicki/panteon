import config from "@panteon/eslint-config/node";

export default [
  { ignores: ["dist/**"] },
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
