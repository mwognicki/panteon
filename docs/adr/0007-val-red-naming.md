---
created: 2026-12-02
status: active
tags:
  - gateway
  - naming
supersedes: []
related: []
---

# ValRed naming

Approval: naming and path convention approved by the maintainer on 2026-12-02.

## Context

The Gateway connectivity layer supports Valkey, Redis, and compatible backends.
Valkey is the preferred implementation. Its application name should reflect that
preference and the broader compatibility boundary.

## Decision

Use **ValRed** for Gateway integration symbols, including `ValRedModule`,
`ValRedService`, and configuration types. Use **`val-red`** for paths, filenames,
and the configuration namespace: `infrastructure/val-red/val-red.module.ts`.

## Rationale and consequences

ValRed puts Valkey first and acknowledges Redis compatibility. `RedisModule`
emphasizes one implementation. The hyphenated path preserves the two-word casing
in kebab-case.

Deployment settings use Redis protocol terminology (`REDIS_*` and Helm `redis`).
The integration name does not restrict which compatible backend can be used.
