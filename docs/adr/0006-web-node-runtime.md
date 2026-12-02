---
created: 2026-12-01
status: active
tags:
  - web
  - runtime
  - containers
supersedes: []
related:
  - "0004"
  - "0005"
---

# Nitro for the web application's Node runtime

Approval: approved by explicit maintainer dictation on 2026-12-01 during PT-4 Dockerfile implementation.

## Context

The web application uses TanStack Start with Vite and server-side rendering. Its Vite build produces a server request handler and client assets, but a handler alone is not a listening HTTP server. Container delivery requires an entry point that serves both dynamic requests and static assets.

## Decision

Integrate Nitro through `nitro/vite`, using its `node-server` preset. Build the web application with Vite and start the generated server with `node .output/server/index.mjs`.

Package the self-contained `.output` directory in the runtime image. Keep the existing TanStack Start and React application structure. Include `.output` in Turbo's restorable build outputs.

## Rationale

Nitro is the Node hosting integration documented by TanStack Start for Vite. It packages the server handler, static assets, and required runtime dependencies into a deployable output without maintaining a custom HTTP adapter.

## Alternatives considered

| Alternative | Trade-off |
|---|---|
| Custom Node HTTP adapter | Requires maintaining request/response conversion, static serving, and server lifecycle behavior. |
| Vite preview as the container server | Uses preview tooling as the deployment runtime instead of a dedicated application server. |
| Static-only hosting | Changes the application's SSR model and does not provide the existing server behavior. |

## Consequences

- Nitro becomes a build dependency of the web application.
- The runtime image needs Node and `.output`, rather than the workspace or Vite tooling.
- Container startup supports the host and port settings of Nitro's Node server.
- Build metadata generated in the web public assets must survive into `.output/public`.
- This decision covers application packaging, not Helm configuration, rollout, or infrastructure deployment.

## References

- [TanStack Start hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting#nodejs--docker)
- [Nitro Vite integration](https://nitro.build/guide)
