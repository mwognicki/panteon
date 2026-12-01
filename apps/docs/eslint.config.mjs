import panteonConfig from "@panteon/eslint-config";

export default [
  {
    ignores: [".docusaurus/**", "build/**"],
  },
  ...panteonConfig,
  {
    files: ["**/*.{ts,tsx,mts,cts,jsx}"],
    rules: {
      "react/react-in-jsx-scope": "off",
    },
  },
];
