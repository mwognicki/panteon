import "reflect-metadata";

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { MainModule } from "@panteon/gateway/main.module";
import { createGraphqlSchema } from "@panteon/gateway/shared/graphql/schema.utils";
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
