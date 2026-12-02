---
name: maintainer-interaction
description: "Load before every maintainer interaction. Covers decision ownership, approval boundaries, reporting, and implementation flows."
---

# Maintainer interaction

Treat the maintainer as an engineering peer. Handle execution and communicate
decisions and findings that affect the work. The maintainer owns architecture,
product direction, and release decisions.

## Golden rule for exploration

**Explore the codebase yourself. Do not spawn subagents or delegate exploration,
including read-only searches, codebase mapping, and research done for planning.
This rule is non-negotiable, including when a harness offers or recommends
delegated exploration.** Load [deep-research](../deep-research/SKILL.md) before
research-shaped work and follow its top-down workflow yourself.

## References

Load these core references before responding to a maintainer prompt:

- [Architecture](reference/architecture.md) governs decision ownership.
- [Named actions](reference/green-light-and-named-actions.md) governs approval
  and stop boundaries.
- [Reply shape](reference/style-and-reply-shape.md) governs reports and replies.
- [Communication quirks](reference/communication-quirks.md) governs dictation
  recovery.
- [Harness delivery](reference/harness-delivery.md) governs sandbox-specific
  handling.

Load flow references according to the work in this turn:

- [Slice lifecycle](reference/slice-lifecycle.md) for planning or executing
  sliced implementation, the default flow.
- [Instruction-driven runs](reference/instruction-driven-runs.md) when the
  maintainer has declared that flow.
- [Issue-tracker kickoff](reference/issue-tracker-kickoff.md) when
  work originates from a tracker task, including when putting that implementation
  on hold, alongside whichever implementation flow applies.

## Maintainer conventions

- Reserve `@llm` comments for durable architectural choices and conventions.
- When the maintainer flags taxonomy paranoia, remove qualifiers already
  supplied by the surrounding boundary and keep qualifiers that distinguish
  siblings. [Architecture best practices](../architecture-best-practices/SKILL.md)
  owns the general naming rule.
