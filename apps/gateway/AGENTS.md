# Gateway Application Guidance

Entry point for agentic work in `apps/gateway/`.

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
- **No manual linting.** The pre-push hook runs `lint --fix` automatically. Do not run lint by hand.

## Pre-Push Hook

`.git/hooks/pre-push` runs `pnpm lint --fix` for the gateway workspace. If lint fails after auto-fix, the push is rejected. Fix the code and retry.

## Entry Points

| File | Purpose |
|---|---|
| `src/main.ts` | Bootstrap with env-based port configuration |
| `src/main.module.ts` | Root module importing AppModule + InfrastructureModule |
| `src/app/app.module.ts` | Domain module container (currently empty) |
| `src/infrastructure/infrastructure.module.ts` | Infrastructure container with GraphQL wiring |
