# Gateway Application Guidance

Entry point for agentic work in `apps/gateway/`.

Start at the root [AGENTS.md](../../AGENTS.md) for workspace boundaries, architecture ownership, and documentation scope.

## Local Purpose

NestJS gateway exposing a GraphQL API over HTTP. Serves as the hosted entry point to Panteon's agent application. Non-domain machinery (health, config, GraphQL wiring) lives in `infrastructure/`; domain-specific modules live in `app/`.

## Module Structure

- **`AppModule`** — domain-specific modules. Each module owns both application logic and GraphQL resolvers for that domain.
- **`InfrastructureModule`** — non-domain-specific machinery: framework wiring, external integrations, health checks. Infrastructure may have its own presentational layer (controllers, resolvers).

Example: `HealthModule` lives in `infrastructure/`, not in `app/`.

## CQRS operations

For operations with DTOs, keep the DTO interface, `Operation<Dto>` subclass,
and handler together in `cqrs/commands/<operation>.ts` or
`cqrs/queries/<operation>.ts`. GraphQL input classes implement the operation's
DTO interface and validate their fields with `class-validator`. See
`src/app/users/cqrs/commands/update-user-localization.ts` and its GraphQL input.

## Naming Conventions

Follow TypeScript best practices: `<purpose>.<role>.ts` for backend files.

- `health.controller.ts` — HTTP controller
- `health.resolver.ts` — GraphQL resolver
- `health.module.ts` — NestJS module
- `health.service.ts` — service logic
- `health.types.ts` — structural artifacts

Methods that return promises must be declared `async`.

## GraphQL object fields

Bind object resolvers to their owning object class with `@Resolver(() => ObjectClass)`.

For resolver-owned object fields, declare the return type and nullability on
`@ResolveField()` in the object's resolver rather than duplicating the field on
the `@ObjectType()` class. Use `@Parent()` to access the resolved parent data.
See the [NestJS resolver documentation](https://docs.nestjs.com/graphql/resolvers#code-first-resolver).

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
| `src/app/languages/` | Public `availableLanguages` GraphQL query with validated sorting input, language objects, and translation-language catalog |
| `src/app/users/` | User account queries and mutations, including independently stored language and country preferences |
| `src/infrastructure/infrastructure.module.ts` | Infrastructure module container |
| `src/shared/graphql/` | Shared GraphQL interfaces, error formatting, and public error codes |
| `src/infrastructure/val-red/` | Optional Redis-compatible connection lifecycle and bounded ping; [naming rationale](../../docs/adr/0007-val-red-naming.md) |
| `src/infrastructure/smtp/` | Global SMTP service with lazy transport, on-demand connectivity checks, and undeliverable-email storage in its own forked MikroORM transaction |
| `src/infrastructure/signal/` | [Signal guidance](src/infrastructure/signal/AGENTS.md): singleton sending preference, sender provisioning via CQRS/GraphQL, serialized CLI operations, and persisted maintenance diagnostics |
| `src/shared/validation/` | Transport-independent validation exception factory and input issues |

## Config

Environment variables loaded via `@nestjs/config`. See `.env.example` for the current set; extend the sample when adding new configuration options.

## Migrations

A PR must eventually introduce no more than one migration file. Before merging,
consolidate its schema changes into that migration. Do not rewrite migrations
already on `main`.

## Container runtime

The Dockerfile packages compiled application code, production dependencies, and compiled migrations. Run migrations explicitly with `node dist/migrate.js` before application startup. See [workflow guidance](../../.github/workflows/AGENTS.md) for build orchestration and publishing ownership.

The Linux AMD64 image also packages the upstream native `signal-cli` executable.
Its upstream OCI image tag and immutable digest are pinned in the Dockerfile. See the
[Signal client internals](../docs/content/internals/gateway/signal.mdx) for
packaging and upgrade guidance, and the [dependency reference](../../docs/references/signal-cli.md)
for version-specific integration details.

Signal-enabled images start cron alongside the normal `node dist/main.js`
command. Account maintenance and its randomized schedule live in
`scripts/signal-maintain.sh`; other image commands bypass cron. NestJS owns no
maintenance scheduler. All account access shares `scripts/signal-run.sh`.

`src/reset-primary-password.ts` is the operator recovery entry point. The image
ships `/app/reset-password.sh` to invoke it; the users service owns the
recovery transaction outside HTTP request handling. See the
[operator guide](../docs/content/gateway/users.mdx#recover-a-forgotten-password)
for invocation and behavior.
