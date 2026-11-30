# Application stack

The approved stack is recorded in [ADR 0003](../adr/0003-gateway-persistence-providers-and-client-stack.md).

| Area | Choice | Responsibility |
|---|---|---|
| Gateway | NestJS | Hosted agent application gateway |
| Main API | GraphQL | Application-facing API contracts |
| Business persistence | PostgreSQL | Persistent business data |
| Vector memory | Qdrant | Vector storage and retrieval for agent memory |
| Inference providers | OpenAI-compatible endpoints | Initial provider integration scope |
| Frontend | TanStack ecosystem, starting with TanStack Router | Client application navigation and related frontend capabilities as specified |

Chakra UI remains a candidate for the component library. Additional TanStack libraries and hybrid application packaging require further decisions.

These choices support the [agent experience](../functional/agent-experience.md) and [application access](../functional/application-access.md) specifications. Detailed schemas and integration contracts belong in focused technical specifications as they are defined.
