# Web Application Guidance

This file provides guidance for the agent skill operating in `apps/web/`.

## Local Purpose

React web frontend for Panteon. Built with Vite and TanStack Start (file-based routing), styled with Chakra UI v3.

## Module Structure

- **`routes/`** — Page-level route components. File names map to URL paths via TanStack Router conventions. Routes should primarily act as wrappers that load the corresponding view components from `components/`.
- **`components/`** — View and reusable UI components. This includes per-route views, layouts, and shared components. Design, layouting, and business logic should live here rather than directly in the route files.
- **`hooks/`** — Custom React hooks.
- **`lib/`** — Utility functions and helpers.
- **`server/`** — Nitro API routes and server-only request handling.

## Naming Conventions

Follow TypeScript best practices. Use kebab-case for directories and PascalCase for React component files.

## Testing Philosophy

- **Test only remarkable changes.** Scaffold and boilerplate do not need tests.
- **Tests protect project-authored behavior, not framework behavior.**
- **A test is warranted when:** domain logic changes, a contract changes, or a bug fix needs regression coverage.
- **No manual linting.** Lint runs automatically on push via the pre-push hook.

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Production build |
| `pnpm preview` | Preview production build |
| `pnpm start` | Run Nitro's production Node server from `.output/` |
| `pnpm test` | Run Vitest suite |
| `pnpm typecheck` | TypeScript check without emit |
| `pnpm lint` | ESLint check (auto-fix on pre-push) |
| `pnpm generate` | Generate typed operations from the gateway's schema file |

## GraphQL operations

Author one operation per `.graphql` file in `src/operations/`. `codegen.ts`
generates typed operation strings into `src/generated/`; commit the output and
regenerate it through the tool rather than editing it manually.

Run `pnpm turbo run generate --filter=@panteon/web` from the workspace root for
the full generation pipeline. Turbo builds the gateway and exports its schema
before running web Codegen. `pnpm generate` in this application consumes the
existing `../gateway/schema.graphql` file directly. Neither command needs a
running gateway, database connection, or `.env` file. Builds and typechecks
consume committed generated output and do not run generation. See the
[GraphQL schema contract](../../docs/technical/graphql-schema.md) for artifact ownership.

## Runtime GraphQL client

`server/api/graphql.post.ts` exposes the same-origin `/api/graphql` endpoint.
Its proxy reads `GATEWAY_GRAPHQL_URL` on the server, forwards bearer authorization,
and preserves upstream HTTP statuses and GraphQL payloads. dotenv loads `.env`
from the application's working directory for development and production;
existing process environment variables take precedence. Configure the endpoint
at runtime; the URL is not exposed through Vite's browser environment.

Use `graphqlRequest` for typed requests and `graphqlQueryOptions` /
`graphqlMutationOptions` with TanStack Query. `useGraphqlQuery` and
`useGraphqlMutation` wrap these options for components under the root's existing
QueryClientProvider. Query keys include the operation and variables; mutation
keys exclude submitted variables. Callers own mutation invalidation and supply
access tokens explicitly. The transport preserves cancellation and reports
network, HTTP, GraphQL, and protocol failures through `GraphqlError`.

## Entry Points

| File | Purpose |
|---|---|
| `vite.config.ts` | Vite + TanStack Start plugin configuration |
| `src/router.tsx` | TanStack Router bootstrap with generated route tree |
| `src/routes/__root.tsx` | Root route with ChakraProvider and QueryClientProvider |
| `codegen.ts` | GraphQL schema source and typed-operation generation |
| `server/api/graphql.post.ts` | Nitro GraphQL proxy route |
| `src/hooks/use-graphql.ts` | Query and mutation hooks using generated operations |

## Container runtime

Nitro packages the SSR server and public assets into `.output/`. See [ADR 0006](../../docs/adr/0006-web-node-runtime.md) for the runtime decision and [workflow guidance](../../.github/workflows/AGENTS.md) for build orchestration and publishing ownership.
