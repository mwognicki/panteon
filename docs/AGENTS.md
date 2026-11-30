# Documentation entry point

| Area | Entry point | Responsibility |
|---|---|---|
| Functional specification | [functional/README.md](functional/README.md) | Actors, capabilities, vocabulary, and product rules |
| Technical specifications | [technical/README.md](technical/README.md) | Cross-component behavior and contracts |
| Architecture decisions | [adr/_INDEX-2026-11-30-open.md](adr/_INDEX-2026-11-30-open.md) | Decisions, rationale, and related companion notes |
| Dependency references | [references/README.md](references/README.md) | Non-obvious version-specific integration findings |
| Operations | [operations/README.md](operations/README.md) | Setup, deployment, acceptance, and recovery procedures |

## ADR selection

Follow the documentation scope in the root guidance. Initial stack choices belong in technical specifications; feature requirements belong in functional specifications. An ADR is for architectural reasoning with context, rationale, alternatives, or trade-offs, not a mandatory receipt for every maintainer choice. Avoid duplicating the same decision across documents.

## ADR contract

Keep ADRs and letter-suffixed companion notes in one flat directory with stable filenames: `NNNN-short-title.md` and `NNNNA-short-title.md`. Continue numbering without reuse. A companion note names its parent in `related`; it does not implicitly amend or supersede it.

Every ADR document starts with YAML front matter:

```yaml
---
created: YYYY-MM-DD
status: active
tags:
  - example
supersedes: []
related: []
---
```

Preserve the original creation date. Status is `active`, `superseded`, or `deprecated`. Tags are lowercase subject terms. `supersedes` and `related` contain quoted ADR identifiers; use supersession only for decisions genuinely replaced.

Metadata status describes the document lifecycle. Record maintainer approval separately in the body: a draft states `Approval: pending`; approved decisions state the approval date and basis. An active draft is not authority to implement. Explicit maintainer dictation is approval; agents never self-approve.

Append every new document, including companion notes, to the current `_INDEX-<started>-open.md` in the same change. Each index holds at most 100 documents. On reaching capacity, rename it `_INDEX-<started>-<closed>.md` using ISO dates and start a new open index with the next document. Closed indexes change only to correct existing entries.

## Specification conventions

Functional and technical specifications use parallel directories, `functional/` and `technical/`, each with a `README.md` entry point. Keep the entry point as an overview and index; add focused specifications alongside it using descriptive kebab-case filenames. Add or update index links in the same change. Link related functional behavior and technical contracts rather than duplicating them.

## Content boundaries

ADRs explain decisions and their consequences. Technical specifications describe contracts; functional specifications describe product behavior. Operations owns procedures and acceptance evidence. Guidance provides navigation and durable working conventions, without deployment state or task progress.

Document essential architectural changes. Routine implementation and UI changes need no ADR or guidance expansion unless requested; correct inaccurate guidance when touched. Keep documents self-contained for a public reader and omit private-project provenance.
