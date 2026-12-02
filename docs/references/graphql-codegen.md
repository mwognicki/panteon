# GraphQL Code Generator

## Client-preset operation lookup

With `@graphql-codegen/client-preset` 7.0.1 and `documentMode: "string"`, a
`.graphql` file containing multiple operations produces separate named document
exports in `graphql.ts`, but the generated `gql.ts` lookup associates that file's
entire source string with only its first operation.

Keep one operation per `.graphql` file so the lookup matches each operation
individually. Named document exports can be imported directly for execution.

Observed in generated output with `@graphql-codegen/cli` 8.0.0. See the
[client preset documentation](https://the-guild.dev/graphql/codegen/plugins/presets/preset-client)
for the generated document formats.
