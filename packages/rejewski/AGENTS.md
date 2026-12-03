# Rejewski

`@panteon/rejewski` is Panteon's shared cryptography library. Start at the
[root guidance](../../AGENTS.md) for workspace conventions and
[ADR 0008](../../docs/adr/0008-rejewski-cryptography-foundations.md) for the
cryptographic design and rationale. Agent guidance and ADRs own agent-facing
contracts; the documentation application explains the library to its readers.

## Boundaries

- Keep cryptographic machinery independent of application frameworks, transport,
  persistence, and mobile platforms.
- Keep envelopes limited to cryptographic metadata. Treat payloads and
  caller-supplied additional authenticated data as opaque bytes; applications
  own business fields and credential schemas.
- Applications own vault-unlocking inputs, secret collection, strength policy,
  and unlock lifetime. Accept caller-supplied secret material.
- Keep installation private material with the installation. Gateway verification
  accepts public material only.
- Use libsodium.js and XChaCha20-Poly1305 with cryptographically random 24-byte
  nonces. Nonce generation is stateless.

## Types

Shared production contracts live under `src/types/`. Reuse them from tests
and implementation; do not duplicate them in test-only API declarations.
Framework module augmentations belong in dedicated `*.d.ts` files and import
shared production contracts where applicable.
Algorithm identifiers come from the closed `Algorithm` enum and remain
specific to each key role and cryptographic construction.

Every function implementation that returns a promise must be explicitly `async`.

## Tests

Use Vitest and the `*.spec.ts` suffix. Runtime verification specs live in
`tests/node/` and `tests/browser/`; keep other specs next to the code they
exercise. Group shared test support by concern rather than using catch-all
helper or contract files. Describe the observable expectation in test names.

Both runtime projects collect the same colocated service specs through the
public package exports. `pnpm test` builds those exports first. Browser
interoperability specs exchange data with Node's CommonJS consumer and compare
deterministic results and error categories. Fixed reference data lives in
`tests/fixtures/`; keep expected values independent of the implementation.

Define shared contracts and production API skeletons first; unimplemented
operations reject with `NotImplementedError`. Write cryptographic behavior
tests against that stable API before implementing those operations. Freezing preserves
their behavior and expectations, not their formatting. Linting, reformatting,
and refactoring are allowed when they preserve the same assertions, coverage,
and expected outcomes. Do not remove or skip tests, weaken assertions, or
change expected outcomes just to make a failing implementation pass. Correct
the implementation instead. If the contract itself needs correction, stop for
maintainer direction.

The browser project runs headlessly in Chromium and WebKit through Playwright.
Install browsers with `pnpm exec playwright install --with-deps chromium webkit`
on a supported host. An optional `PLAYWRIGHT_WS_ENDPOINT` connects to a matching
remote Playwright server.

## Tooling

Use the shared Prettier, ESLint, and TypeScript configurations. The local ESLint
configuration includes test files, overriding the shared configuration's test
exclusions. TypeScript source targets browser-compatible APIs; Node types are
available for tooling without adding Node globals to source by default.

| Command             | Purpose                                         |
| ------------------- | ----------------------------------------------- |
| `pnpm build`        | Build ESM/CommonJS JavaScript and declarations  |
| `pnpm format:check` | Check formatting without rewriting files        |
| `pnpm lint`         | Check source and tests without auto-fixing them |
| `pnpm test`         | Run Vitest                                      |
| `pnpm typecheck`    | Check TypeScript without emitting output        |

Linting and formatting may be applied before and after behavioral contracts
are frozen, provided they preserve test behavior.

The Vite configuration owns library outputs. Package exports select ESM or
CommonJS JavaScript with matching declarations; Vitest reuses the Vite
configuration. Export service classes, errors, and shared types without
singleton instances or standalone bound-method exports. Service interfaces
live under `src/types/services/`.
