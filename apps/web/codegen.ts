import type { CodegenConfig } from "@graphql-codegen/cli";

import { prefixedClientPreset } from "./codegen-preset";

const config: CodegenConfig = {
  documents: ["src/operations/**/*.graphql"],
  generates: {
    "src/generated/": {
      preset: prefixedClientPreset,
      presetConfig: {
        fragmentMasking: false,
      },
      config: {
        documentMode: "string",
        enumsAsTypes: true,
        // Omitted fields keep their value; explicit null clears nullable fields.
        inputMaybeValue: "T | null | undefined",
        scalars: {
          DateTime: {
            input: "string",
            output: "string",
          },
        },
        strictScalars: true,
        typesPrefix: "T",
        useTypeImports: true,
      },
    },
  },
  schema: "../gateway/schema.graphql",
};

export default config;
