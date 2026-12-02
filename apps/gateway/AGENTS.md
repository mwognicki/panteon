# Gateway Application Guidance

Entry point for agentic work in `apps/gateway/`.

Start at the root [AGENTS.md](../../AGENTS.md) for workspace boundaries, architecture ownership, and documentation scope.

## Local Purpose

NestJS gateway exposing a GraphQL API over HTTP. Serves as the hosted entry point to Panteon's agent application. Non-domain machinery (health, config, GraphQL wiring) lives in `infrastructure/`; domain-specific modules live in `app/`.

## Module Structure

- **`AppModule`** — domain-specific modules. Each module owns both application logic and GraphQL resolvers for that domain.
- **`InfrastructureModule`** — non-domain-specific machinery: framework wiring, external integrations, health checks. Infrastructure may have its own presentational layer (controllers, resolvers).

Example: `HealthModule` lives in `infrastructure/`, not in `app/`.

## Naming Conventions

Follow TypeScript best practices: `<purpose>.<role>.ts` for backend files.

- `health.controller.ts` — HTTP controller
- `health.resolver.ts` — GraphQL resolver
- `health.module.ts` — NestJS module
- `health.service.ts` — service logic
- `health.types.ts` — structural artifacts

## Testing Philosophy

- **Test only remarkable changes.** Scaffold, boilerplate, and framework wiring do not need tests.
- **Tests protect project-authored behavior, not framework behavior.** Do not test that NestJS dependency injection works or that Apollo Server starts.
- **A test is warranted when:** domain logic changes, a contract changes, or a bug fix needs regression coverage.
- **No manual linting.** Lint runs automatically on push via the pre-push hook. Do not run lint by hand.

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start in watch mode |
| `pnpm build` | Production build via `nest build` |
| `pnpm generate` | Export `schema.graphql` using the compiled schema-generation entry point |
| `pnpm test` | Run Vitest suite |
| `pnpm typecheck` | TypeScript check without emit |
| `pnpm lint` | ESLint check (auto-fix on pre-push) |

## Entry Points

| File | Purpose |
|---|---|
| `src/main.ts` | Bootstrap with env-based port configuration |
| `src/main.module.ts` | Root module importing AppModule + InfrastructureModule |
| `src/app/app.module.ts` | Domain module container |
| `src/infrastructure/infrastructure.module.ts` | Infrastructure container with GraphQL wiring |
| `src/generate-schema.ts` | Standalone schema export from resolver metadata; keep its resolver list aligned with domain and infrastructure modules |

## Schema generation

Run `pnpm turbo run generate --filter=@panteon/web` from the workspace root to
build the gateway, export its schema, and regenerate web operations in order.
The standalone schema exporter requires no runtime environment configuration,
HTTP listener, or database connection. See the
[GraphQL schema contract](../../docs/technical/graphql-schema.md) for artifact ownership.
The gateway's Turbo `pre-push` task includes schema generation alongside the
inherited lint and typecheck checks.

## Config

Environment variables loaded via `@nestjs/config`. See `.env.example` for the current set; extend the sample when adding new configuration options.

## Container runtime

The Dockerfile packages compiled application code, production dependencies, and compiled migrations. Run migrations explicitly with `node dist/migrate.js` before application startup. See [workflow guidance](../../.github/workflows/AGENTS.md) for build orchestration and publishing ownership.
