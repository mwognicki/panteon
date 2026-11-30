---
created: 2026-11-30
status: active
tags:
  - typescript
  - workspace
  - documentation
supersedes: []
related:
  - "0001"
---

# Workspace and documentation conventions

Approval: maintainer-directed initialization on 2026-11-30.

## Decision

Start with primarily TypeScript product code. Separate runnable applications under `apps/`, reusable libraries and tooling under `packages/`, and infrastructure under `infra/`. Create members when their implementation is requested; do not scaffold language-first trees or future applications.

Use root agent guidance as a brief entry point, with nested guidance at ownership boundaries. Store skills once in `.agents/skills/` and expose them through relative harness symlinks. Keep stack preferences outside skills.

Separate functional specifications, technical contracts, architectural decisions, dependency references, and operational procedures. Use stable numbered ADR files, explicit approval, lifecycle metadata, and manual bounded indexes under the contract in `docs/AGENTS.md`.

## Consequences

Agents can crawl from root to the affected area without loading unrelated implementation details. Guidance excludes live deployment state and private-project references. Toolchain selection and individual application boundaries require their own decisions.
