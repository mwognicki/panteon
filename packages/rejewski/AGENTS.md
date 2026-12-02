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

## Tests

Write tests before implementation. Once written, tests and their fixtures are
fixed: do not modify, move, remove, skip, or weaken them to accommodate the
implementation. Do not alter test discovery to hide failures. If a fixed test
exposes a contract problem, stop for maintainer direction.

Verify the public package entry point in Node and real browser engines,
including the browser bundler path and shared interoperability fixtures.
Node or jsdom execution alone does not establish browser compatibility.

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

Format and lint tests before they are frozen. Afterwards, keep checks
non-mutating.
