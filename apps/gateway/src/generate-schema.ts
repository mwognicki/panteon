import "reflect-metadata";

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { createGraphqlSchema } from "@panteon/gateway/generate-schema/create-graphql-schema";
import { MainModule } from "@panteon/gateway/main.module";
import { lexicographicSortSchema, printSchema } from "graphql";

async function generateSchema(): Promise<void> {
  const schema = await createGraphqlSchema(MainModule);
  await writeFile(
    resolve(__dirname, "../schema.graphql"),
    `${printSchema(lexicographicSortSchema(schema))}\n`,
  );
}

generateSchema().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
