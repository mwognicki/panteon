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

Every REST response uses a DTO class, including unhealthy responses. Return class instances rather than inline response objects.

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
| `pnpm test` | Run Vitest suite |
| `pnpm typecheck` | TypeScript check without emit |
| `pnpm lint` | ESLint check (auto-fix on pre-push) |

## Entry Points

| File | Purpose |
|---|---|
| `src/main.ts` | HTTP bootstrap with configured CORS and port binding |
| `src/main.module.ts` | Root composition and GraphQL configuration |
| `src/app/app.module.ts` | Domain module container |
| `src/infrastructure/infrastructure.module.ts` | Infrastructure module container |
| `src/infrastructure/graphql/` | GraphQL error formatting and public error codes |
| `src/infrastructure/val-red/` | Optional Redis-compatible connection lifecycle and bounded ping; [naming rationale](../../docs/adr/0007-val-red-naming.md) |
| `src/shared/validation/` | Transport-independent validation exception factory and input issues |

## Config

Environment variables loaded via `@nestjs/config`. See `.env.example` for the current set; extend the sample when adding new configuration options.

Keep configuration parsing and validation in the existing Zod-based configuration setup. Runtime services own operational health-state evaluation.

Consumers inject `ConfigService` as `configService` and read configuration through private getters using `get` or `getOrThrow`. Do not inject configuration factory tokens or cache resolved configuration in constructors. Modules explicitly import each consumed configuration through `ConfigModule.forFeature`. Where lazy caching is needed, cache after resolution and retry the lookup while the value is undefined.

## Container runtime

The Dockerfile packages compiled application code, production dependencies, and compiled migrations. Run migrations explicitly with `node dist/migrate.js` before application startup. See [workflow guidance](../../.github/workflows/AGENTS.md) for build orchestration and publishing ownership.
