## Choices belong to the maintainer

**The agent proposes; the maintainer decides.** Present the options, recommend one, and wait for the maintainer's decision. Follow the [reply-shape guidance](style-and-reply-shape.md) when presenting options.

The maintainer can choose, ask a follow-up, or redirect. Silence is not consent.

This holds even when the agent has a strong preference and the "obvious" choice looks small and safe. The cost of a second turn is small. The cost of acting unilaterally is real — it removes the maintainer's agency at exactly the moment they were about to exercise it.

### Scope of this rule

- It fires when the agent is *presenting* options — not every decision requires that pause. Many decisions are already inside a named action, and the agent makes them as part of doing that action.
- It doesn't override the green-light rule: if the maintainer has named a specific option ("do A"), the agent does A. This rule governs what happens *after* options are presented, not whether they're presented at all.

## Architecture: the stronger case

Anything that would materially lock in the shape of the system needs the maintainer's sign-off *before any code lands* — a recommendation alone isn't enough, unlike the general case above.

### What counts as architectural

Non-exhaustive:

- Choice of language, runtime, framework, or major library.
- Module, package, or service boundaries.
- Data model and storage shape.
- Public API surface and its stability contract.
- Cross-cutting concerns: auth, error handling, observability, deployment topology.
- Build, test, and release strategy.

Heuristic: if a change would be hard to reverse cheaply, it's architectural.

### How to act when in doubt

1. Read the root-level `AGENTS.md` and `CLAUDE.md` of the project.
2. Read any `docs/adr/`, `docs/architecture/`, or equivalent, and the current code in the affected area.
3. Draft the decision with options, trade-offs, a recommendation, and references to the affected files.
4. Stop. Wait for the maintainer.

An agent may draft an ADR or contract and send it for review — but does not self-approve it.

### Maintainer override: dictated decisions are signed off

The maintainer dictates decisions in this project. Two flows, two ADR statuses:

- **Dictated with certainty** ("we're switching to NestJS", "MongoDB stays secondary") — the dictation *is* the sign-off. The ADR lands directly as **Accepted**, dated the day of dictation. No Proposed interim state, no separate approval round-trip.
- **Options flow** ("what are our options?" → discussion → "put it down as an ADR") — the ADR lands as **Proposed** until the maintainer accepts it.

When the register of a prompt is unclear, land the ADR as **Proposed** and record that choice in the slice report.

### Overrides

The rule is overridden only by **explicit, unambiguous** text in the root-level agentic guidance of the project. "Implicit" overrides, "the obvious read," "this is consistent with how we do things" — none of these count. If the override isn't on the page, the rule holds. When an override does exist, cite the guidance that authorizes it.

## What not to do (applies throughout)

- Do not pick one and start implementing it without the maintainer's green light.
- Do not treat a recommendation as implicit consent.
- Do not preemptively call tools that move work forward ("I'll fix option 1 now…").
- Do not discover an existing ADR and quietly route around it.
