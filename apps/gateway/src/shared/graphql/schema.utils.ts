import type { Type } from "@nestjs/common";
import { Module } from "@nestjs/common";
import { DiscoveryModule, DiscoveryService, ModulesContainer, NestFactory } from "@nestjs/core";
import type { GqlModuleOptions } from "@nestjs/graphql";
import {
  GRAPHQL_MODULE_OPTIONS,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import type { GraphQLSchema } from "graphql";

@Module({ imports: [DiscoveryModule, GraphQLSchemaBuilderModule] })
class SchemaBuilderModule {}

/** Build the code-first schema from registered providers without booting the application runtime. */
export async function createGraphqlSchema(rootModule: Type<unknown>): Promise<GraphQLSchema> {
  const graph = await NestFactory.createApplicationContext(rootModule, {
    abortOnError: false,
    logger: false,
    preview: true,
  });

  try {
    const options = graph.get<GqlModuleOptions>(GRAPHQL_MODULE_OPTIONS);
    if (!options.autoSchemaFile) {
      throw new Error("Schema export requires code-first GraphQL configuration.");
    }

    const builder = await NestFactory.createApplicationContext(SchemaBuilderModule, {
      abortOnError: false,
      logger: false,
    });

    try {
      const modules = [...graph.get(ModulesContainer).values()];
      const providers = builder.get(DiscoveryService).getProviders({}, modules);
      // @llm Untyped @Resolver() classes have no resolver-name metadata. Let the
      // schema factory select GraphQL metadata from all discovered metatypes.
      const classes = [
        ...new Set(
          providers
            .map((provider) => provider.metatype)
            .filter((type) => typeof type === "function"),
        ),
      ];

      return await builder.get(GraphQLSchemaFactory).create(classes, {
        ...options.buildSchemaOptions,
        skipCheck: false,
      });
    } finally {
      await builder.close();
    }
  } finally {
    await graph.close();
  }
}
