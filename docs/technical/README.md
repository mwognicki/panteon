# Technical specification entry point

The gateway is hosted on Kubernetes and agents execute inside Kubernetes workloads. Application access is private through Tailscale, including access to VPN-only MCP services. The mobile interface targets iPhone.

Product code is primarily TypeScript. Workspace placement is defined in the root agent guidance.

| Specification | Scope |
|---|---|
| [Scheduling](scheduling.md) | Scheduling constraints for calendar reminders |
| [Application stack](application-stack.md) | NestJS gateway, GraphQL API, PostgreSQL persistence, Qdrant memory, OpenAI-compatible providers, and TanStack frontend |
| [GraphQL schema](graphql-schema.md) | Gateway-owned schema artifact and web operation generation |
| [GraphQL errors](graphql-errors.md) | Gateway error payloads, validation messages, and client handling |

Plugin implementation, detailed gateway/mobile protocols, native integrations, packaging workflows, and the UI component library require further maintainer decisions.

Add links here when technical contracts are specified. Keep product behavior in the [functional specification](../functional/README.md), decision rationale in ADRs, and deployment procedures in operations.
