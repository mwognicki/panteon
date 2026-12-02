# GraphQL schema contract

The gateway's code-first GraphQL resolver metadata is the schema source.
`apps/gateway/schema.graphql` is its generated, lexicographically sorted SDL
snapshot. The gateway owns this artifact; the web application's GraphQL Codegen
configuration consumes it to validate operations and generate typed documents.

Commit the schema snapshot and generated web documents alongside changes to
their sources. Regenerate artifacts through their owning commands rather than
editing them by hand.

The gateway's standalone schema exporter scans the application module graph in
Nest preview mode. A separate context uses DiscoveryModule and the schema builder
to generate the schema from discovered provider metatypes, including untyped
resolvers. Registered resolvers are included automatically, with no exporter list
to maintain. Production `buildSchemaOptions` are reused, with validation enabled.

Preview suppresses application provider construction and lifecycle hooks; module
imports and registration expressions are still evaluated. Schema export does not
start HTTP, connect to PostgreSQL, or create a primary user.

Turbo's `generate:client` workflow orders gateway compilation and
`generate:schema` before web operation generation. `generate:schema:dev` exports
the same schema directly from TypeScript sources, with build metadata as its
prerequisite. Schema export declares its inputs and output for cache invalidation
and restoration. Web Codegen runs on each explicit generation request; its
tracked outputs are not used as a cache key.

The gateway's Turbo pre-push task includes `generate:schema` alongside lint and
typecheck. The existing hook's clean-worktree check catches changes to the committed
snapshot.

Normal application builds use the committed artifacts and do not run generation.
