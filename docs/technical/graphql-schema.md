# GraphQL schema contract

The gateway's code-first GraphQL resolver metadata is the schema source.
`apps/gateway/schema.graphql` is its generated, lexicographically sorted SDL
snapshot. The gateway owns this artifact; the web application's GraphQL Codegen
configuration consumes it to validate operations and generate typed documents.

Commit the schema snapshot and generated web documents alongside changes to
their sources. Regenerate artifacts through their owning commands rather than
editing them by hand.

The gateway's standalone schema exporter loads resolver metadata through Nest's
schema builder without initializing the application runtime, connecting to
PostgreSQL, or creating a primary user. Turbo orders gateway compilation,
schema export, and web operation generation. Schema export declares its inputs
and output for cache invalidation and restoration. Web Codegen runs on each
explicit generation request; its tracked outputs are not used as a cache key.

The gateway's Turbo pre-push task includes schema generation alongside lint and
typecheck. The existing hook's clean-worktree check catches changes to the
committed snapshot.

Normal application builds use the committed artifacts and do not run generation.
