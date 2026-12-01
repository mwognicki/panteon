---
created: 2026-11-30
status: active
tags:
  - web-ui
  - frontend
  - react
supersedes: []
related: []
---

# Web UI Application Stack

## Decision

Adopt the following stack for the `apps/web/` frontend:

- **Build tool:** Vite
- **Framework:** React
- **Router:** TanStack React Router (file-based routing via TanStack Start)
- **Server state:** TanStack Query
- **Client state:** Zustand (deferred)
- **UI library:** Chakra UI v3
- **Color mode:** next-themes (deferred)

## Rationale

The stack mirrors `contracts-gui`, a proven internal project of comparable scope and maintainer preference. Reusing the same dependency choices reduces context-switching and leverages already-paid integration costs. Vite and React are baseline defaults; TanStack Start provides the required file-based routing and SSR capabilities.

## Consequences

- Chakra UI v3 requires `@emotion/react` as a peer; this is included in the dependency set.
- File-based routing simplifies the route tree management but requires specific folder structures in `src/routes/`.
- Next-themes handles light/dark/system color mode with a class-attribute strategy.
