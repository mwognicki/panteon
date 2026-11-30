import base from "./base.js";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  ...base,
  {
    settings: {
      react: {
        version: "detect",
      },
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
];
