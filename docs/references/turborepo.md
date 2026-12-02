# Turborepo

## Tracked generated files in task inputs

With Turbo 2.11.13, the web generation task's `--dry=json` output includes
tracked files under `src/generated/` even with explicit source-file input globs
and a `!src/generated/**` exclusion. Moving the generated files out of the
worktree changes the task hash, so a warm cache does not restore them under the
same key.

Keep web Codegen uncached to avoid that dependency on its own outputs. The
backend schema export excludes its single `schema.graphql` output and supports
cache restoration independently.

See [Turbo task inputs](https://turborepo.dev/docs/reference/configuration#inputs)
and [cache configuration](https://turborepo.dev/docs/reference/configuration#cache).
