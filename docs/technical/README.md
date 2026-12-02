# Technical specification entry point

This directory holds the initial technical specifications. Ongoing
implementation and contributor documentation lives in the documentation
application's [Internals section](../../apps/docs/content/internals/).

The gateway is hosted on Kubernetes and agents execute inside Kubernetes workloads. Application access is private through Tailscale, including access to VPN-only MCP services. The mobile interface targets iPhone.

Product code is primarily TypeScript. Workspace placement is defined in the root agent guidance.

| Specification | Scope |
|---|---|
| [Scheduling](scheduling.md) | Scheduling constraints for calendar reminders |
| [Application stack](application-stack.md) | NestJS gateway, GraphQL API, PostgreSQL persistence, Qdrant memory, OpenAI-compatible providers, and TanStack frontend |
| [GraphQL schema](graphql-schema.md) | Gateway-owned schema artifact and web operation generation |

Plugin implementation, detailed gateway/mobile protocols, native integrations, packaging workflows, and the UI component library require further maintainer decisions.

Keep product behavior in the [functional specification](../functional/README.md),
decision rationale in ADRs, and user/operator guides in the
[documentation application](../../apps/docs/content/intro.mdx).
