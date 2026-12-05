# Web Application Guidance

This file provides guidance for the agent skill operating in `apps/web/`.

## Local Purpose

React web frontend for Panteon. Built with Vite and TanStack Start (file-based routing), styled with Chakra UI v3.

## Module Structure

- **`routes/`** — Page-level route components. File names map to URL paths via TanStack Router conventions. Routes should primarily act as wrappers that load the corresponding view components from `components/`.
- **`components/`** — View and reusable UI components. This includes per-route views, layouts, and shared components. Design, layouting, and business logic should live here rather than directly in the route files.
- **`hooks/`** — Custom React hooks grouped under `account/`, `authentication/`,
  `localization/`, and `shared/`. Keep hook tests beside their implementations.
- **`stores/`** — Zustand store factories. The sidebar creates its store once per
  mounted instance so server-rendered requests do not share UI state.
- **`lib/`** — Utility functions and helpers.
- **`locales/`** — App-owned Lingui message catalogs.
- **`server/`** — Nitro API routes and server-only request handling.

## Naming Conventions

Follow TypeScript best practices. Use kebab-case for directories and PascalCase for React component files.
React component props interfaces live in the component's TSX file, as an exception
to the shared structural-type placement rule. Export them only when another
module needs them; keep other contracts under `src/types/`.
Use `@panteon/web/*` for client imports and `@panteon/web/server/*` for server
imports. Keep the server scope before the client scope in Vite and Vitest aliases;
Nitro's server bundler also registers the server scope.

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
| `pnpm generate:client` | Generate typed operations from the gateway's schema file |
| `pnpm i18n:extract` | Extract source messages into Lingui catalogs and remove obsolete entries |

## Localization

See the [localization contributor guide](../docs/content/internals/localization.mdx)
for authoring messages, catalog ownership, browser-language reporting, preference
transport, country formatting, and the extraction/build workflow. Use
`useCountryFormatting` for displayed user numbers and dates; keep Lingui and
Chakra locale contexts tied to the UI language.

## GraphQL operations

<!-- Remove this bootstrap section once representative web features demonstrate
the GraphQL workflow; use those implementations as the precedent. -->

Author one operation per `.graphql` file in `src/operations/`. `codegen.ts`
generates typed operation strings into `src/generated/`; commit the output and
regenerate it through the tool rather than editing it manually.

Run `pnpm turbo run generate:client --filter=@panteon/web` from the workspace root
for the full generation pipeline. Compiled and source-based schema workflows are
described in the [contributor guide](../docs/content/internals/web/development.mdx).
See the [GraphQL schema contract](../../docs/technical/graphql-schema.md) for
artifact ownership.

## Runtime GraphQL client

`server/api/graphql.post.ts` exposes the same-origin `/api/graphql` endpoint.
Its proxy reads `GATEWAY_GRAPHQL_URL` on the server, forwards bearer authorization,
and preserves upstream HTTP statuses and GraphQL payloads. Environment setup and
production configuration are covered in the
[web configuration guide](../docs/content/web/configuration.mdx).

`server/api/auth/` owns login, session checks, and logout. Gateway tokens stay in
an httpOnly cookie; `server/lib/authentication.ts` validates sessions through
`me` and refreshes expired access tokens. The GraphQL endpoint resolves the
cookie's access token and forwards it directly to Gateway as bearer authorization.
See the [authentication contributor guide](../docs/content/internals/web/authentication.mdx)
for endpoint contracts, expiry, and failure handling.

Use `graphqlRequest` for typed requests and `graphqlQueryOptions` /
`graphqlMutationOptions` with TanStack Query. `useGraphqlQuery` and
`useGraphqlMutation` wrap these options for components under the root's existing
QueryClientProvider. Query keys include the operation and variables; mutation
keys exclude submitted variables. Callers own mutation invalidation. Browser
callers use the same-origin cookie boundary without supplying access tokens.
The transport preserves cancellation and reports
network, HTTP, GraphQL, and protocol failures through `GraphqlError`.
Server auth requests reuse `graphqlRequest` with the configured Gateway endpoint
and explicitly supplied access tokens where needed. Keep bearer credential
composition in `src/lib/graphql-credentials.ts` and cookie handling in
`server/lib/session-cookie.ts`, separate from the GraphQL transport.

## Authentication and presentation

The root route checks sessions through `getAuthenticationState`, a TanStack Start
server function that invokes the Nitro session handler in-process and propagates
cookie updates. The router owns a QueryClient per instance; the root seeds `me`
from the session's user and clears cached data when the authenticated identity
changes. `_guest` and `_authenticated` are pathless route layouts guarding
`/login` and `/account`. Login and logout also clear the query cache.

Views live under `components/`; the login form receives data and submit callbacks
while auth hooks own requests and navigation. Use React Hook Form for form state,
validation, and submission handling. Presentation uses the semantic
`app.*` color tokens in `src/theme.ts` and Lucide icons from `react-icons/lu`.
Brand/logo icons may use another React Icons subset, such as `react-icons/fa6`.
Shared spacing roles use `app.*` spacing tokens; login and error headings reuse
`app.headingGap`. The theme owns card/input shadows and the shared input recipe.
Reuse these tokens and recipes rather than repeating their values in views.
Use only `normal`, `bold`, and `extrabold` font weights. The theme maps inherited
component weights into this palette.
Use the shared light surfaces, gray text, orange primary palette, and desaturated
navy secondary palette from `src/theme.ts`.
Use the `brand` color palette for branded controls and avatars; keep semantic
status palettes distinct. Sidebar states use the theme's `app.sidebar.*` tokens.
Sidebar components live together under `components/layout/sidebar/`, including
the header, controls, navigation items, icon slots, and user menu. These
components receive data and callbacks; `AppSidebar` connects them to its Zustand
store. Narrow screens retain a collapsed rail; expansion overlays the content
without changing its width. Route navigation and resolution collapse the narrow
sidebar, while opening the user menu preserves its state.

`ToastProvider` owns a Chakra toaster per rendered app tree above route content,
so notifications survive navigation. Use `useToaster` for closable success
notifications at the bottom right; the shared duration is five seconds.

## Entry Points

| File | Purpose |
|---|---|
| `vite.config.ts` | Vite + TanStack Start plugin configuration |
| `src/router.tsx` | TanStack Router bootstrap, per-instance QueryClient, and generated route tree |
| `src/routes/__root.tsx` | Session loading and the per-router Query provider |
| `src/components/layout/AppDocument.tsx` | Reactive localization and the HTML shell with Chakra and toast providers |
| `src/components/shared/LocalizationProvider.tsx` | Per-tree translation instances and independent country-formatting context |
| `lingui.config.ts` | Source locale and catalog extraction configuration |
| `codegen.ts` | GraphQL schema source and typed-operation generation |
| `server/api/graphql.post.ts` | Nitro GraphQL proxy route |
| `src/hooks/shared/use-graphql.ts` | Query and mutation hooks using generated operations |
| `src/hooks/localization/use-user-localization.ts` | Session-seeded active preferences and mutation with identity-scoped current-user refresh |
| `src/hooks/localization/use-country-formatting.ts` | Country-driven number and date formatting for user data |
| `src/hooks/localization/use-report-browser-language.ts` | Authenticated browser-language reporting lifecycle |
| `src/hooks/account/use-account-localization.ts` | Supported-language query and independent account localization autosaves |

## Container runtime

Nitro packages the SSR server and public assets into `.output/`. See [ADR 0006](../../docs/adr/0006-web-node-runtime.md) for the runtime decision and [workflow guidance](../../.github/workflows/AGENTS.md) for build orchestration and publishing ownership.
