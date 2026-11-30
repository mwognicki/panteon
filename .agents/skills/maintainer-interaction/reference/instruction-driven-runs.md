# Instruction-driven runs

The second contracted interaction flow, alongside slicing. The maintainer
declares it for a run — explicitly: "this will not be sliced", "you will
follow my instructions strictly", "no proactive additions". Until the
maintainer says otherwise, the declaration governs the whole run.

## The contract

1. **One instruction, one implementation, one commit.** Every valuable
   change to the codebase lands as a commit after the instruction that
   produced it. An instruction that produces no change produces no commit
   (a rename-only instruction, a pure question). Only the unit of work
   changes: the instruction replaces the slice.
2. **Minimum reasonable effort, convention-aligned.** "Minimum" means the
   smallest complete implementation of what was asked, still following
   the project's conventions. It never means a degenerate stub: "create
   the empty aggregates" is a conventions-aligned minimal aggregate —
   not an empty class, and not one method more than asked.
3. **Nothing unrequested.** No proactive additions, no speculative
   scaffolding, no "while I'm here" cleanups, no scope widening between
   instructions. Within the named scope, mechanical micro-decisions
   (file placement, helper reuse, formatting) are the agent's;
   architectural decisions remain the maintainer's, always
   (`reference/architecture.md`).
4. **Stop after every instruction.** Report what landed in one short
   line, stop, wait. The next instruction is never inferred — per-step
   green light applies with the instruction as the step
   (`reference/green-light-and-named-actions.md`).
5. **Out-of-band edits follow the same rule.** A mid-run instruction
   unrelated to the current flow (a skill edit, a doc fix) lands on the
   running branch as its own commit — one instruction, one commit still
   holds.
6. **The repository may sit in an invalid state between instructions.**
   The slice-lifecycle "repo operational at every commit" default does
   not apply here. Linting, type checking, and other testing in an
   instruction-driven run are the maintainer's sole decision, declared
   at the start of the run: either after each addition, or deferred to
   explicit verification instructions later. The agent runs them only
   when instructed — a deliberate exception to the default, not an
   oversight to correct.

## Review manual changes and commit

When the maintainer asks the agent to find their manual changes, understand
them, and commit them if they are sound, the request is one conditional
instruction with a whole-project scope:

1. Inspect the complete worktree, including staged, unstaged, and untracked
   changes. Do not restrict discovery to the package or files named in the
   surrounding conversation.
2. Understand every discovered change in its relevant repository context.
   Follow the project's research workflow and affected-area guidance far
   enough to review behavior, integration, and consistency; a diff-only
   scan is insufficient.
3. If all changes are sound, stage all reviewed changes and create exactly
   one commit on the current branch, using the repository's commit-message
   convention.
4. If any change is potentially buggy, clearly invalid, or failing, do not
   commit any of the changes. Report the concrete findings briefly and stop
   for the maintainer.

The review gate is atomic: do not commit a sound subset while withholding a
problematic subset unless the maintainer explicitly scopes a follow-up
instruction that way.

## How it differs from slicing

| | Sliced run | Instruction-driven run |
|---|---|---|
| Unit of work | Slice (smallest useful increment, agent-planned) | The maintainer's instruction |
| Who sequences | Agent proposes the slice plan | Maintainer issues every step |
| Commit cadence | One per slice | One per instruction |
| Agent latitude | Plan the path to the final form | Execute the named step only |
| Stop boundary | End of slice | End of instruction |
| Repo state | Operational at every commit | May sit invalid between instructions; verification is a maintainer decision, declared up front |

Everything else — architecture ownership, reply shape, repo operational
state, communication quirks, tool-failure rules — applies unchanged.
