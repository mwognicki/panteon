# Rejewski

`@panteon/rejewski` is Panteon's shared cryptography library. See the
[Rejewski guide](../../apps/docs/content/internals/rejewski.mdx) for the name's
attribution and the boundary between cryptographic machinery and application
policy. Start at the [root guidance](../../AGENTS.md) for workspace conventions.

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

## Tests

Use Vitest and the `*.spec.ts` suffix. Runtime verification specs live in
`tests/node/` and `tests/browser/`; keep other specs next to the code they
exercise. Group shared test support by concern rather than using catch-all
helper or contract files. Describe the observable expectation in test names.

Write cryptographic behavior tests before implementation. Freezing preserves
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
| `pnpm format:check` | Check formatting without rewriting files        |
| `pnpm lint`         | Check source and tests without auto-fixing them |
| `pnpm test`         | Run Vitest                                      |
| `pnpm typecheck`    | Check TypeScript without emitting output        |

Linting and formatting may be applied before and after behavioral contracts
are frozen, provided they preserve test behavior.
