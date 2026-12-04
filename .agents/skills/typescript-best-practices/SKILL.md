---
name: typescript-best-practices
description: "Reusable TypeScript design and code-organization guidance: interface discipline, module boundaries, structural-vs-executable separation, frontend kebab-case, backend role-suffixed naming, and test colocation."
metadata:
  short-description: Reusable TypeScript design and architecture guidance
---


# TypeScript Best Practices

Use this skill when working on TypeScript code that benefits from explicit API design, stronger boundaries, and disciplined module structure.

This skill is project-agnostic. Stack choices belong in repository guidance and maintainer-approved architecture records, outside skills. Surface-specific coding patterns live in the references.

## When To Use

- Writing, reviewing, or refactoring TypeScript code in any project shape (single package, frontend app, backend service, TUI, monorepo).
- Deciding module boundaries, type placement, file naming, or interface shape.
- Shaping lint, format, or test conventions.

Defer to `maintainer-interaction` for process and slice discipline. Defer to `deep-research` for research-shaped work. Do not duplicate their rules here.

## Core Goals

Optimize for:

- stable boundaries
- clear contracts
- low hidden complexity
- small implementation surfaces
- understandable module ownership
- SOLID-oriented design
- **incremental delivery** — never break the build. Ship the smallest change that keeps the build green and the existing behavior intact; layer improvements on top.
- **strict reuse of existing code** — before introducing a new component / hook / helper / type, search the codebase for an existing equivalent. Duplication is a tax; reuse is the default. Only create new when nothing fits.

## Dependency Version Discipline

- Before adding or upgrading any TypeScript dependency, check the package registry and install the latest stable version. Do not copy stale versions from memory, examples, templates, or old lockfiles.
- Treat compiler, bundler, and test-runner major versions as deliberate choices. Check their current stable releases instead of defaulting to familiar older majors.
- A previous stable major is allowed when the newest major is too fresh for the required ecosystem. Confirm the incompatibility against the affected tools, use the newest compatible release of the previous major, and record the constraint in repository-local guidance or `docs/references/<dependency>.md`.
- Match related packages as one compatibility set: TypeScript, runtime types, bundler, test runner, linter, formatter, plugins, and framework adapters. A individually current package set can still be incompatible.
- Add `@types/node` as a dev dependency by default in TypeScript packages. Match it to the repository's supported Node.js major; omit it only when the package is intentionally runtime-agnostic and no source, tests, config, or tooling uses Node APIs or globals.
- After changing dependency versions, regenerate the lockfile and run lint, build/type-check, and tests. Tool configuration schemas may require migration after a major upgrade.

## TypeScript Conventions

- Prefer `interface` over `type` when describing object-like contracts.
- Use `type` for unions, mapped types, conditional types, and similar cases where `interface` is not suitable.
- Prefix interfaces with `I`.
- Prefix type aliases with `T`.
- For TSX props, prefer interfaces such as `I...Props` when the component contract has meaningful complexity or reuse.
- Prefer top-level `import type { ... }` over inline `import { type Foo }`.
- Prefer absolute imports via TypeScript path mapping when the repository supports them.
- Omit file extensions when importing from TypeScript files (`./foo`, not `./foo.ts`); explicit TypeScript extensions conflict with common `tsconfig` module-resolution settings.
- Use `SCREAMING_SNAKE_CASE` for module-level constants.
- Add brief intent comments only when they materially improve readability. Commenting the obvious is not expected in this project — no file-purpose headers on self-describing files (`.gitignore`, `.dockerignore`), no restatement of what the code below plainly says.
- Do not export types or interfaces that nothing consumes; remove stale or unused structural artifacts immediately.
- Do not introduce interfaces or types that duplicate shapes already available from dependencies or from other modules in the same package.
- When an operation needs one primitive value, pass that value directly unless the external contract requires an object. Do not create a one-field DTO and type file solely to wrap it.
- **Never use `any`.** Use `unknown`, generics, `Record<string, unknown>`, narrowing helpers, or `@ts-expect-error` with a justification. See the Linting section for the full replacement playbook.

### Backend Typing: Optional, Not Null Union

In backend TypeScript, a field that may be absent is `optional` (`field?: string`), not a `null` union (`field: string | null`). The `| null` pattern is a frontend convention driven by JSON deserialization and API response shapes; it does not belong in backend domain code, aggregates, entities, or DTOs.

The rule:

- **`field?: Type` for optional fields.** The field may be undefined. No `| null`.
- **`field: Type` for required fields.** No union with null.
- **Database nullable columns map to optional fields.** A `nullable: true` column in a TypeORM entity is `field?: Type`, not `field: Type | null`.
- **`null` is for explicit absence at the persistence boundary only.** If a column is nullable and the ORM returns `null`, the repository maps it to `undefined` when constructing the aggregate or read model. The aggregate and above never see `null`.

This applies to entities, aggregates, DTOs, response types, GraphQL objects, and GraphQL inputs. The frontend may use `| null` in its own types; backend does not.

### Backend Domain Authority

Command and query handlers coordinate; they do not contain domain logic. If an
operation asks whether a user may mutate an aggregate, that eligibility is an
aggregate invariant. Put the role, ownership, membership, or equivalent rule
on the aggregate, or on an enriched aggregate that carries the actor facts it
needs. The handler loads those facts, calls the domain operation, persists the
aggregate, and maps a typed domain error; it does not reimplement the predicate
with raw-field branching.

Query handlers may filter read projections by read-access policy, but never
decide eligibility to mutate aggregate state.

### Prefer Booleans Over Enums For Binary Choices

Do not introduce an enum when a boolean expresses the same thing. A `YesNo` enum with `YES`/`NO` is a boolean in disguise. An `OrganizationVisibility` enum with `PUBLIC`/`PRIVATE` is an `isPublic: boolean`. Enums add ceremony (a type, a registration file, a GraphQL enum, a pg enum type, a migration) for zero expressive power over a single boolean field.

The rule:

- **Binary choice → boolean field.** Use `isX: boolean`, not `enum XVisibility { A, B }`.
- **Three or more mutually exclusive values → enum.** This is the only time an enum earns its cost.
- **The `is` prefix applies.** `isPublic`, not `public: boolean` (reserved word) and not `visibility: boolean` (noun, not a state question).

### Naming: Booleans Are States, Not Adjectives

Boolean fields and properties that represent a derived state use the `is` prefix: `isPhoneVerified`, `isActive`, `isEnabled`. Fields that store the raw evidence (`phoneVerifiedAt`, `deactivatedAt`) keep the noun-past-tense shape — they are timestamps, not states.

- **`isX` for derived booleans** computed from presence, equality, or another field.
- **`xAt` for timestamp evidence** — the raw field backing the boolean.
- **Never `xVerified: boolean`** — ambiguous. `isXVerified: boolean` is unambiguous.

### Stub The Infrastructure, Not The Logic

When a requirement calls for a flow that depends on infrastructure not yet available (SMS, email, payments, external APIs), stub **only the infrastructure seam** — never the flow itself. See `architecture-best-practices` → "Stub The Infrastructure, Not The Logic" for the full rule. The TypeScript-specific application:

- **Build the full flow.** Generate the code, store it in cache (Valkey, Redis), dispatch via a post-commit action, retrieve on verification, compare, and mark the result. Every step is real logic.
- **Stub only the external seam in one function.** The code generator returns a hard-coded string instead of a random one. The SMS sender logs to the console instead of calling a provider. One function, one file.
- **Mock data, never semantics.** Keep placeholder values private to the service method or adapter that will obtain real data. Callers use that method; they must not import or index placeholder constants, arrays, or fixtures directly. Keep the intended dependency direction and real resolution logic intact.
- **Expose the future asynchronous contract now.** If the real source will be asynchronous, declare the placeholder method `async` with the intended `Promise<T>` return contract. Callers await or return its result instead of consuming synchronous placeholder values.
- **Test through the data-source boundary.** Inject an asynchronous fake source while exercising the real consuming service or resolver logic. Include rejected promises where authored error handling, fallback decisions, or dependent work could regress; do not replace the logic under test or test trivial promise passthroughs.
- **No "stubbed" annotations in GraphQL descriptions, DTO comments, or validation messages.** The stub is an implementation detail of the infrastructure seam, not a contract surfaced to the API consumer.
- **Replace the implementation at the boundary.** Connecting the real source must preserve method signatures, asynchronous behavior, and caller code. Caller refactoring signals that semantics were stubbed alongside the data.

## File And Module Organization

- Keep one concept per file or module.
- **Soft cap: ~400 lines per file.** Going modestly above is fine (long interfaces, generated tables, fixture data), but if a file is clearly going to keep growing, split it now rather than later. One concept per file + small surface area is the goal; the line cap is just a forcing function for it.
- Split features into adjacent files grouped by responsibility.
- Use directories to group related routes, services, schemas, components, hooks, utilities, or tests.
- Use `index.ts` barrels or explicit package exports only when they improve clarity.
- **Public/internal type split.** When a package exports structural types AND has internal metadata types that share names or sit in the same conceptual space, put them in a `src/types/` directory with sibling files by audience and a barrel `types/index.ts`. Public types reference internal types via type-only imports; the barrel re-exports both.
- **Type files live under `src/types/`, not next to executables.** Structural artifacts (`interface IFoo`, `type TBar`) belong in a sibling `types/` directory that executables import from. Apply the separation unconditionally once the package has more than one executable module; before that, inline is fine.
- Keep types and schemas close to the code that directly uses them unless they are shared contracts.
- Put cross-feature or cross-package logic behind a dedicated shared boundary.
- **Anything likely to be reused across packages must live in its own dedicated workspace package.** Don't inline shared utilities, types, or hooks into the first consumer and copy them around — promote to a workspace package (e.g. `@repo/<name>`) so all consumers depend on one stable surface. The bar is "will more than one package want this?" not "has more than one package already grabbed a copy."
- Re-exports are useful when they improve readability without hiding ownership.
- Keep components focused and composable; prefer extracting shared logic over duplicating it.
- When working in routed frontend applications, keep route/page files thin and delegate most behavior to view, feature, hook, or layout layers.

## File Naming

Names are documentation. Follow these conventions so file purpose is obvious from the path. Backend and frontend use different shapes — pick by context, don't mix.

### `*.ts` files — kebab-case (default)

For React / TUI / Ink / general frontend code, use kebab-case multi-word names:

- `api-client.ts` — service / client module
- `format-date.ts` — utility module
- `auth-schema.ts` — validation / parsing schema

Hook files use the `use-` prefix:

- `use-media-query.ts`
- `use-debounced-value.ts`

Store files (where state-management libraries are in play, e.g. Zustand) use the `.store.` segment:

- `use-language.store.ts`
- `use-cart.store.ts`

### `*.ts` files — `<purpose>.<role>.ts` (backend, optional)

For backend services and library packages, prefer a two-part `<purpose>.<role>.ts` shape where `<role>` signals what kind of file it is. The role suffix is a documentation aid, not a hard rule — append it whenever the role would already appear in the name anyway (`.service.ts`, `.schema.ts`, `.repository.ts`, `.utils.ts`, `.types.ts`, `.config.ts`). Skip it for files that don't fit a known role; not every backend file is a service or repository.

Good examples:

- `index.ts` — barrel / entrypoint
- `keycloak.consts.ts` — module constants, DI tokens included; one consts file per module, never split by kind
- `file-storage.service.ts` — executable service logic
- `auth.types.ts` — structural artifacts (interfaces, DTOs, type aliases)
- `auth.utils.ts` — stateless helpers
- `auth.schema.ts` — validation / parsing schema
- `events.repository.ts` — persistence layer
- `database.config.ts` — configuration module

Bad examples:

- `very-important.ts` — purpose is unclear, will become a junk drawer
- `veryImportant.ts` — camelCase filenames hide the role
- `very-important-helpers.ts` — `helpers` is a synonym for "stuff"

The `<role>` dot does not apply to frontend names. Frontend files use kebab-case, with `use-` and `.store.` as the only fixed segments.

### `*.tsx` files — PascalCase (both contexts)

Application components use **multi-word PascalCase**. Single-word components (`Button.tsx`, `Card.tsx`) are reserved for genuine framework primitives (shadcn/ui, etc.). Hooks return JSX in `.tsx` files, not `.ts`.

Good examples:

- `DefaultHeader.tsx`
- `LanguageProvider.tsx`
- `OrderSummary.tsx`
- `EventDetails.tsx`

Bad examples:

- `Profile.tsx` — single-word application component, conflicts with primitive conventions
- `userProfile.tsx` — camelCase hides the React-component contract
- `user-profile.tsx` — kebab-case is for non-component files, not TSX

### Framework structural files — exception (both contexts)

TanStack and other framework-driven files keep their own conventions because the tools reference them by exact name:

- `router.tsx`, `routeTree.gen.ts` — TanStack Router
- `vite.config.ts`, `vitest.config.ts` — Vite / Vitest
- `tsconfig.json`, `eslint.config.js` — tooling

Don't rename generated files (`.gen.ts`, `routeTree.gen.ts`, etc.) — they're owned by their generator.

## Directory Structure — Avoid Flat Lists

A flat directory of 10+ files of the same kind is a signal that natural groupings were missed. Nest by cohesive unit, but only when the grouping is obvious:

- **Component families** — if one component composes several sub-components that only exist to serve it, nest them together. `footer/DefaultFooter.tsx` alongside `footer/FooterAbout.tsx`, `footer/FooterCopyright.tsx`.
- **Feature clusters** — group feature-local files (components, hooks, types, utils) into a feature directory when they form a cohesive unit with a clear owner.
- **Threshold** — if a directory exceeds ~8 files of the same kind, look for natural splits. Do not nest for nesting's sake.

Sibling files inside a nested directory use **relative imports** (`./Sibling`). External consumers use **absolute paths** via the TS path mapping (`@/components/layout/footer/DefaultFooter`).

## Boundary Discipline

- Depend on other modules or packages only through stable public interfaces.
- Never reach into another module's or package's internals through deep imports or private files.
- Shared cross-module types should live in a real shared package or in the public API of the owning module.
- Internal implementation changes should not force consumer changes if the public interface is preserved.
- Export the smallest stable surface consumers actually need.
- **One file, one kind of export.** A module exports **either** structural artifacts (interfaces, type aliases, runtime symbols like `Symbol`/`const` for metadata keys) **or** concrete implementations (classes, functions, instances) — never both. Mixing them makes the boundary unclear: a consumer who imports the type also pulls the implementation, and a consumer who imports the implementation also pulls the type. The two audiences are different and the file should serve one. When the same shape needs both a public interface and a public implementation, split them — `foo.types.ts` for the shape, `foo.ts` for the implementation. Barrel `index.ts` re-exports both, but the leaf files stay single-purpose.

## Interface Discipline

- Prefer interfaces, contracts, and schemas over concrete implementation details at boundaries.
- Prefer abstract contracts or explicit service interfaces when behavior is the dependency.
- Design APIs as if they will be consumed by an unknown external caller.
- Prefer idiomatic TypeScript API design over short-term implementation convenience.
- Prefer stable signatures and boundaries early.
- Avoid unnecessary API churn as internals evolve.

For frontend component contracts specifically, see [references/headless-components.md](references/headless-components.md).

## Separation Of Structural And Executable Code

- Keep structural artifacts and executable logic in separate files.
- Structural artifacts include commands, queries, DTOs, interfaces, abstract classes, and other boundary-defining constructs.
- Executable logic includes transformations, validations, computations, orchestration, and rule evaluation.
- Structural code may be explicit and verbose; executable logic should stay lean.
- **Type files under `src/types/`, executables at `src/<role>.ts`.** When a package has structural artifacts (interfaces, type aliases, metadata symbols) used by more than one executable module, place them under `src/types/` split by audience (public vs internal) with a barrel `src/types/index.ts`. Executable modules import from there. Don't sprinkle `interface IFoo` declarations across `decorators.ts`, `reflect.ts`, `validate.ts`, etc. — structural artifacts in one place, executables stay focused on their behavior.

## Architecture Guardrails

- DRY means reducing duplicate concepts, not just duplicate lines.
- Prefer reuse when it clearly improves consistency, but balance abstraction against simplicity.
- Keep SOLID principles in mind when shaping modules, contracts, and responsibilities.
- **Prefer the fewest lines that achieve the same business logic.** TypeScript does not benefit from explicit verbosity or descriptive padding — fewer lines lower future maintenance cost on pointlessly bloated files. Applies to both backend and frontend. This is not about aesthetics — it is about minimizing the number and unpredictability of complexity and failure points: every redundant line is a thing that can drift, break, or mislead a future reader. Examples of enforcing this rule:
  - ORM naming strategy: a single naming strategy (snake-case or project-chosen) maps camelCase properties to database columns — entities carry no per-column `name:` overrides.
  - Abstract base entity: every relational entity extends an abstract base carrying the UUID PK + timestamps; no entity re-declares those fields.
  - Repository provider pattern: use the base-repository provider factory when an entity needs only shared operations. When domain-specific methods justify a repository subclass, register that injectable class with `useClass` under the same entity-derived token; let the DI container construct it rather than adding a custom factory. A module can use both forms for different entities.
- **Throw framework-provided exceptions, not bespoke payloads.** Use the framework's built-in exception classes (`UnauthorizedException`, `ConflictException`, etc.) with the error code as the message — no hand-crafted `{ errorCode, httpStatus, message }` objects. The error code says it all. Applies to any framework with a built-in exception hierarchy.
- **Discriminate thrown errors by type, not by string codes.** When a library throws typed error classes, catch and branch on `instanceof` — not on string error codes or status-code sniffing. The library owns the typed error hierarchy; stacked catches: first `if (error instanceof SpecificError)`, fallback `throw error`. Language-agnostic principle.
- **Surface layers return dispatch results verbatim.** Resolvers, controllers, and similar surface layers return the bus/dispatch result directly — no mapping (`return true`, `return false`) at the surface. Void contracts are enforced at the handler level, not the surface. Applies to any CQRS or command-bus pattern.
- **Keep response contracts truthful.** Match declared nullability and collection shape to values the application actually returns. Populate required fields at the owning layer; do not use `null` or an invented empty collection to stand in for data that was not loaded.
- **Map only when the shape changes.** If rows already satisfy a response contract, return or group them directly. When combining sources, make precedence and any intentional overrides visible at the composition point.
- Avoid fat services; split orchestration, validation, transformation, and persistence into focused units.
- **Controllers and resolvers stay lean.** Mapping logic lives in separate methods or dedicated mapper modules — never inline in the handler. When the same data serves multiple surfaces (e.g., REST controller + GraphQL resolver), synchronize the response shape through a shared mapper; both surfaces consume the same mapped result.
- Small stateless reusable helpers that do not need dependency injection should stay plain helpers rather than container-bound services.
- Do not let DTOs leak into domain code.
- Avoid contextual binding hacks that swap behavior implicitly between environments.
- **Never scatter CLI flags or entrypoint concerns across module factories.** Reading `process.argv` inside `TypeOrmModule.forRootAsync`'s `useFactory`, `MongooseModule.forRootAsync`'s `useFactory`, or any other DI factory is a domain-boundary leak: the factory's job is to read config and produce options, not to inspect the entrypoint that booted the process. If the entrypoint needs different DI wiring (e.g. a `--dry-run` mode), use a separate module composition (a `DryRunModule` that overrides providers) or a `Test.createTestingModule` with `overrideModule` — never `process.argv` checks in factories.
- Keep entrypoints such as `index.ts` limited to startup, lifecycle, exports, and top-level composition.
- Do not put business logic in entrypoints.
- Do not blend registers or ownership layers. If something is manually registered into a runtime registry, avoid also treating it as an IoC-managed service unless the design truly requires both roles.
- Avoid floating async work; await, return, or explicitly manage asynchronous execution paths.
- In TSX, prefer hoisted named handlers over inline anonymous functions in props when the interaction logic is non-trivial or reused.
- Prefer minimal, composable changes that align with the existing architecture instead of broad structural rewrites.
- Treat generated artifacts as read-only implementation outputs; update them through their owning tooling rather than manual edits.

## Testing

Read [references/testing.md](references/testing.md) whenever writing, reviewing, or shaping tests. It owns test-selection discipline and testing conventions; in particular, tests protect project-authored behavior rather than chasing coverage of frameworks, dependencies, protocols, or well-known third-party endpoints.

## Linting

Linting is mandatory — every project ships a working linter config and CI fails on lint errors. The rule set below is linter- and version-agnostic; the concrete `eslint.config.*` / `biome.json` / `oxlintrc` is a repository-local choice.

Required rules (regardless of linter):

- **Recommended TypeScript rules** — whatever set the linter ships as "recommended" + "recommended-type-checked" (type-aware rules catch real bugs the untyped set misses).
- **No unused imports** — error-level. Dead imports rot fast and signal abandoned code paths.
- **No unused locals / vars / function args** — warn-level. Underscore-prefixed names (`_foo`) are exempt by convention; function args only after the last used one.
- **No explicit `any`** — error-level. `any` disables type checking at the call site and is contagious (it spreads through every consumer). Use the right replacement instead:
  - Shape genuinely unknown at the boundary (JSON parse, third-party blob, user input) → `unknown` + a narrowing helper (Zod schema, type guard, manual discriminant check).
  - Generic over a still-unknown type → `function identity<T>(value: T): T { return value; }`, then let inference do the work.
  - Dynamic key access on an object → `Record<string, unknown>` and access through `unknown`.
  - Mocking a third-party type you don't control → construct the minimum interface you actually consume (`interface IJustWhatINeed { foo(): void }`) and cast through `unknown` once at the boundary.
  - Genuine last-resort escape hatch where no other option works → `@ts-expect-error` with a one-line comment explaining why. The `@ts-expect-error` itself fails the build if the error disappears, so the debt is visible. Never `as any`.
- **Type-aware `no-unsafe-*` rules are off by default.** They produce too much noise on real-world codebases where the boundary between trusted and untrusted data isn't always clean. Trust the type-checker; don't double-charge for it.
- **Import sort** — automatic, deterministic, single style across the repo. No bikeshedding in code review.
- **Object key sort** — natural, case-insensitive, ascending; only enforce when ≥4 keys in the literal. Smaller literals aren't worth the noise; `allowLineSeparatedGroups` lets authors group related keys visually.
- **Prettier-compatible formatting** — formatting is the formatter's job, not the linter's. If the linter ships a formatter integration, wire it; otherwise delegate to Prettier or Biome's formatter.

Rules that are explicitly **not** required (and why):

- Stylistic nits (semicolons, quotes, trailing comma) — leave to the formatter.
- Naming convention enforcers — repository-local decision, encode in repo config if desired.
- Max-warnings / max-lines-per-file style hard caps — these belong in code review, not the linter, so reviewers can apply judgment instead of mechanical splits.

The repo's CI must run the linter with `--max-warnings 0` (or equivalent) so warnings don't quietly accumulate.

## Formatting

Use the repository's chosen formatter and settings consistently. Keep formatting rules out of lint rules when the formatter already enforces them.

## Data And Query Shape Guidance

- Co-locate typed query or transport interfaces with the hooks or utilities that own those queries when the contracts are feature-local.
- Keep shared data-access concerns behind a dedicated shared boundary rather than scattering transport wiring across unrelated components.

## Complexity Control

- Unnamed or poorly understood complexity is a critical risk.
- Prefer the smallest implementation surface that correctly satisfies the requirement.
- When one query, one branch, or one step can replace several, prefer the simpler shape.
- Every additional query, branch, check, or moving part should be justified by a real requirement rather than speculative precision.
- Every abstraction should have a clear purpose, clear location, and clear name.
- If a construct cannot be explained plainly, do not introduce it.
- Hidden complexity is forbidden; avoid implicit behavior, unclear abstractions, and scattered logic without clear ownership.

## What Belongs In Repository-Local Instructions Instead

Keep project-specific material out of this skill, for example:

- framework-specific exceptions
- repository-specific import conventions
- project-specific time libraries
- local file-size limits
- local naming deviations
- branch-specific or workflow-specific rules
- stack preferences

Those belong in repository-local instructions such as `AGENTS.md`.

## References

- [references/headless-components.md](references/headless-components.md) — frontend component contract (props in, callbacks out).
- [references/backend-monorepo.md](references/backend-monorepo.md) — backend package scripts and monorepo layout.
- [references/testing.md](references/testing.md) — test-selection discipline, Vitest structure, patterns, and configuration.
