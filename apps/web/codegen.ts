import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  documents: ["src/operations/**/*.graphql"],
  generates: {
    "src/generated/": {
      preset: "client",
      presetConfig: {
        fragmentMasking: false,
      },
      config: {
        documentMode: "string",
        enumsAsTypes: true,
        inputMaybeValue: "T | null | undefined",
        scalars: {
          DateTime: {
            input: "string",
            output: "string",
          },
        },
        strictScalars: true,
        useTypeImports: true,
      },
    },
  },
  schema: "../gateway/schema.graphql",
};

export default config;
