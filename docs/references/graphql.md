# GraphQL.js

## Declaration identity across CommonJS and ESM

With GraphQL.js 17.1.0, `@nestjs/graphql` 14.2.2, and TypeScript 6.0.3,
CommonJS application imports and Nest's ESM declarations can resolve separate
GraphQL declaration trees under `moduleResolution: "bundler"`.

A schema returned by `GraphQLSchemaFactory.create()` then fails to typecheck as
an argument to `printSchema` or `lexicographicSortSchema`: TypeScript reports
separate declarations of the private `_queryType` property, even though both
types come from the same installed GraphQL version.

The Node gateway supplies `customConditions: ["node"]` so both consumers select
GraphQL's Node export branch and share one declaration tree. Keep that condition
when using the gateway's CommonJS and bundler-resolution configuration together.

See [TypeScript custom conditions](https://www.typescriptlang.org/tsconfig/#customConditions)
and the [GraphQL.js 17.1.0 package metadata](https://registry.npmjs.org/graphql/17.1.0).
