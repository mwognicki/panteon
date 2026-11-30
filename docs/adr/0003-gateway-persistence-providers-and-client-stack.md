---
created: 2026-11-30
status: active
tags:
  - nestjs
  - graphql
  - postgres
  - qdrant
  - inference
  - tanstack
supersedes: []
related:
  - "0001"
  - "0002"
---

# Gateway, persistence, providers, and client stack

Approval: maintainer-directed on 2026-11-30.

## Decision

- Implement the gateway with NestJS.
- Use PostgreSQL for business persistence.
- Use Qdrant for vector memory.
- Initially support inference providers through OpenAI-compatible endpoints only.
- Use GraphQL as the main application API layer.
- Use the TanStack ecosystem for the frontend application, starting with TanStack Router. Select additional TanStack libraries as their requirements are defined.

## Consequences

Business persistence and vector memory have distinct storage responsibilities. Provider settings must support the initial OpenAI-compatible endpoint scope. Client-facing contracts center on GraphQL.

These choices do not select an ORM, database schemas, embedding models, GraphQL transport details, or a hybrid packaging framework. TanStack Router is selected; TanStack Start and other ecosystem libraries are not implicitly selected.

## Open decision

Chakra UI is under consideration. No UI component library is selected by this decision.
