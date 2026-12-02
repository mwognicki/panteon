import type { CodegenConfig } from "@graphql-codegen/cli";
import "dotenv/config";

const schema = process.env.GATEWAY_GRAPHQL_URL;

if (!schema) {
  throw new Error(
    "GATEWAY_GRAPHQL_URL is required. Set it in the environment or apps/web/.env.",
  );
}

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
  schema,
};

export default config;
