import "reflect-metadata";

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { NestFactory } from "@nestjs/core";
import { GraphQLSchemaBuilderModule, GraphQLSchemaFactory } from "@nestjs/graphql";
import { UsersResolvers } from "@panteon/gateway/app/users/graphql/users.resolvers";
import { AuthResolvers } from "@panteon/gateway/infrastructure/auth/graphql/auth.resolvers";
import { HealthResolver } from "@panteon/gateway/infrastructure/health/health.resolver";
import { lexicographicSortSchema, printSchema } from "graphql";

async function generateSchema(): Promise<void> {
  const app = await NestFactory.createApplicationContext(GraphQLSchemaBuilderModule, {
    logger: false,
  });

  try {
    const schema = await app
      .get(GraphQLSchemaFactory)
      .create([HealthResolver, ...AuthResolvers, ...UsersResolvers]);

    await writeFile(
      resolve(__dirname, "../schema.graphql"),
      `${printSchema(lexicographicSortSchema(schema))}\n`,
    );
  } finally {
    await app.close();
  }
}

generateSchema().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
