# Architecture decision records

## ADR selection

Follow the [documentation scope in the root guidance](../../AGENTS.md#documentation-scope). Initial stack choices belong in technical specifications; feature requirements belong in functional specifications. An ADR is for architectural reasoning with context, rationale, alternatives, or trade-offs, not a mandatory receipt for every maintainer choice. Avoid duplicating the same decision across documents.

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

Metadata status describes the document lifecycle. Record maintainer approval separately in the body.

- A clearly dictated decision is approved on the date of dictation. Record that date and the basis for approval.
- A draft from an options discussion or an ambiguous instruction states `Approval: pending` until the maintainer approves it. Mention pending approval in the work report.

Implementation requires maintainer approval. Follow existing ADRs and surface any conflict with a proposed change.

Append every new document, including companion notes, to the current `_INDEX-<started>-open.md` in the same change. Each index holds at most 100 documents. On reaching capacity, rename it `_INDEX-<started>-<closed>.md` using ISO dates and start a new open index with the next document. Closed indexes change only to correct existing entries.
