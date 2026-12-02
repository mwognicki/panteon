# Documentation entry point

| Area | Entry point | Responsibility |
|---|---|---|
| Functional specification | [functional/README.md](functional/README.md) | Actors, capabilities, vocabulary, and product rules |
| Technical specifications | [technical/README.md](technical/README.md) | Initial technical specifications |
| Documentation application | [Introduction](../apps/docs/content/intro.mdx) and [Internals](../apps/docs/content/internals/) | User/operator guides and ongoing implementation/contributor documentation |
| Architecture decisions | [ADR guidance](adr/AGENTS.md) and [current index](adr/_INDEX-2026-11-30-open.md) | Decisions, rationale, and related companion notes |
| Dependency references | [references/README.md](references/README.md) | Non-obvious version-specific integration findings |
| Operations | [operations/README.md](operations/README.md) | Setup, deployment, acceptance, and recovery procedures |

## Specification conventions

Functional and initial technical specifications use parallel directories, `functional/` and `technical/`, each with a `README.md` entry point. Keep the entry point as an overview and index. Focused specifications use descriptive kebab-case filenames; update the relevant index when adding or changing one. Ongoing implementation documentation belongs in the documentation application's Internals section rather than extending the initial specifications with parallel material.

## Content boundaries

ADRs explain decisions and their consequences. Technical specifications capture initial technical choices and contracts; functional specifications describe product behavior. The documentation application owns user/operator guides, with implementation details and contributor/maintainer material under Internals. Operations owns operational records, acceptance evidence, and recovery procedures. Guidance provides navigation and durable working conventions, without deployment state or task progress.

Document essential architectural changes. Routine implementation and UI changes need no ADR or guidance expansion unless requested; correct inaccurate guidance when touched. Keep documents self-contained for a public reader and omit private-project provenance.
