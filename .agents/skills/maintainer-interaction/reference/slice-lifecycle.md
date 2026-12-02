# Slice lifecycle

A slice is the smallest useful, reviewable change that lands in one commit
and leaves the repository [operational](#repository-operational-state).
Propose the next slice that improves the system or reduces uncertainty.
Sequence slices so each can be reviewed, redirected, or reverted on its own.

## Four steps per slice

1. **Implement.** Make the agreed code, documentation, or configuration
   changes. Update the slice plan where it lives. Record what landed, any
   deviations, and deliberate shortcuts with a stated upgrade path
   (`ponytail`), including shortcuts the slice retires.
2. **Update guidance.** Follow the repository's documentation scope. Update
   affected `AGENTS.md`, `CLAUDE.md`, or skills when the slice changes
   ownership, navigation, or durable conventions. Keep transient details
   such as test counts and branch state in the work record.
3. **Commit.** Use the current branch and the repository's commit-message
   convention unless directed otherwise. Follow [git-policies](../../git-policies/SKILL.md)
   for commit identity and [harness delivery](harness-delivery.md) for
   sandbox-specific handling.
4. **Report.** Say what landed and name the next slice, or say the plan is
   complete. Use the [reply-shape guidance](style-and-reply-shape.md#lead-with-the-next-action)
   and stop at the [approval boundary](green-light-and-named-actions.md).

## Verification timing

Defer routine mechanical checks and tests until all changes in the agreed
implementation are complete. Then run the required checks and tests before
pushing and opening the PR/MR. Do not routinely repeat validation after each
slice. Intermediate slices still have to preserve operational state.

Run a check earlier only when genuinely necessary to proceed safely or
resolve a concrete uncertainty, such as a failure or unexpected tool result,
or when the maintainer explicitly instructs it. Mandatory Git hooks still
run when committing; they do not justify adding a full validation cycle at
every commit.

After fixing a failure, rerun only the checks whose results the fix
invalidated. Trust checks the maintainer already ran at the relevant
boundary unless a later edit invalidates them. An explicit
[implementation hold](issue-tracker-kickoff.md#putting-implementation-on-hold) overrides routine validation
and operational-state requirements.

## Repository operational state

At each boundary, preserve the repository's existing ability to build,
test, run, deploy, publish, and be observed. Keep existing paths, flags,
and configuration working. Ensure file references resolve and pair
migrations with their reversals.

Documented TODOs, deliberate shortcuts, agreed scope cuts, and omissions
allowed by project testing rules can land as planned. Record them in the
slice note.

Plan the slice order to avoid introducing a broken interval. If a
regression appears, include the fix in the current slice. If the fix
would exceed the slice's scope or needs an external dependency, get the
maintainer's explicit consent before landing the temporary regression and
agree where the corrective slice belongs.

Record any approved regression in the slice note. Work on the corrective
slice next unless the maintainer explicitly chooses a different position.
If a regression is discovered after landing, make its correction the next
slice.

## Guidance touch-ups between slices

Small, scoped guidance fixes can land without a separate slice. Commit each
touch-up on the same branch after the current slice's commit and before the
next slice begins. Preserve the repository's operational state and follow
the same commit rules.
