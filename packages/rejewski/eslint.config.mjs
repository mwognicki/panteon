import shared from "@panteon/eslint-config/base";

export default [
  ...shared.map((config) =>
    Object.keys(config).length === 1 && "ignores" in config
      ? { ignores: ["**/dist/**", "**/coverage/**", "**/*.config.*"] }
      : config,
  ),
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
