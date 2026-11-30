# Application stack

These are the initial maintainer-selected technologies.

| Area | Choice | Responsibility |
|---|---|---|
| Gateway | NestJS | Hosted agent application gateway |
| Main API | GraphQL | Application-facing API contracts |
| Business persistence | PostgreSQL | Persistent business data |
| Vector memory | Qdrant | Vector storage and retrieval for agent memory |
| Inference providers | OpenAI-compatible endpoints | Initial provider integration scope |
| Frontend | TanStack ecosystem, starting with TanStack Router | Client application navigation and related frontend capabilities as specified |
| Hybrid application | Capacitor JS | Native mobile integration and packaging for the hybrid client |

Chakra UI remains a candidate for the component library. Additional TanStack libraries, individual native integrations, and packaging workflows require further decisions.

These choices support the [agent experience](../functional/agent-experience.md) and [application access](../functional/application-access.md) specifications. Detailed schemas and integration contracts belong in focused technical specifications as they are defined.

## Workspace tooling and tests

- Use pnpm for package management.
- Use Turborepo for workspace task orchestration.
- Use Vitest for every application that has tests and is supported by Vitest, including NestJS applications.

## Extension support

The application must support plugins for additional functionality. The plugin interface, discovery, loading, lifecycle, and integration boundaries are deferred technical decisions; no mechanism or SDK is selected here. Product intent lives in the [agent experience](../functional/agent-experience.md#plugins).

## Documentation site

Use Docusaurus to publish the project documentation. Update documentation regularly as the product and its technical contracts evolve, and deploy the site to a static hosting service such as GitHub Pages. The hosting destination and publication workflow remain to be selected.
