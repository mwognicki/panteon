# Documentation entry point

| Area | Entry point | Responsibility |
|---|---|---|
| Functional specification | [functional/README.md](functional/README.md) | Actors, capabilities, vocabulary, and product rules |
| Technical specifications | [technical/README.md](technical/README.md) | Cross-component behavior and contracts |
| Architecture decisions | [ADR guidance](adr/AGENTS.md) and [current index](adr/_INDEX-2026-11-30-open.md) | Decisions, rationale, and related companion notes |
| Dependency references | [references/README.md](references/README.md) | Non-obvious version-specific integration findings |
| Operations | [operations/README.md](operations/README.md) | Setup, deployment, acceptance, and recovery procedures |

## Specification conventions

Functional and technical specifications use parallel directories, `functional/` and `technical/`, each with a `README.md` entry point. Keep the entry point as an overview and index; add focused specifications alongside it using descriptive kebab-case filenames. Add or update index links in the same change. Link related functional behavior and technical contracts rather than duplicating them.

## Content boundaries

ADRs explain decisions and their consequences. Technical specifications describe contracts; functional specifications describe product behavior. Operations owns procedures and acceptance evidence. Guidance provides navigation and durable working conventions, without deployment state or task progress.

Document essential architectural changes. Routine implementation and UI changes need no ADR or guidance expansion unless requested; correct inaccurate guidance when touched. Keep documents self-contained for a public reader and omit private-project provenance.
