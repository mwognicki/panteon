# Issue-tracker cooperation

Use this reference to start work originating from an issue-tracker task. It extends both the [slice lifecycle](slice-lifecycle.md) and [instruction-driven runs](instruction-driven-runs.md) with a tracker kickoff and rules for interacting with the original issue.

The maintainer can choose either implementation flow for tracker-originated work or for work they initiate directly. Apply the tracker kickoff when the work originates from an issue.

## Understanding checkpoint

Read the original task and comments, then follow project guidance and the research workflow to understand the requested change. Respond to the maintainer in prose: explain your understanding, what should be added or changed, how it fits, and any unresolved requirements. Wait for confirmation before starting implementation planning or execution.

If the maintainer corrects the understanding, update it and stop again for confirmation. Continue after the maintainer confirms the understanding or explicitly authorizes continuation. Then follow the applicable implementation flow and its approval boundaries. The kickoff confirmation does not by itself approve a slice plan or authorize an implementation instruction.

## Significant changes to the task

Use comments on the original issue to preserve a history of significant maintainer redirections or scope extensions so work can resume accurately after an interruption. Post a comment before proceeding with work that depends on a change to the task's agreed scope or direction. This guidance authorizes those comments. Record what changed faithfully and distinguish maintainer decisions from agent suggestions.

Do not post routine green lights or approvals for work already in scope. For example, “implement slice 3” or “proceed with slice 2” authorizes that slice and must not be posted as an issue comment. The same applies to instructions to carry out already-agreed work in an instruction-driven run. If a message also materially redirects or extends the task, record only the change in scope or direction.

The latest maintainer direction supersedes conflicting task wording, previous plans, and agent interpretations, subject to higher-priority execution and security constraints. If posting a required comment fails, retain the change in the conversation, report the failure, and pause dependent work until the change is recorded or the maintainer explicitly redirects you. Claim a comment was posted only after confirming it was saved.

## Implementation branch preflight

Before implementation, load git-policies and inspect the working tree, current branch, and repository remote. Verify whether the task starts from main. Fetch origin and compare local main with origin/main; checking a potentially stale remote-tracking reference alone is insufficient. Bring main up to date with a fast-forward when safe, then create and check out a new task branch from that updated main using git-policies naming.

Preserve unrelated work and existing branches. Do not reset, discard, stash, rebase, or overwrite changes merely to satisfy this preflight. If main diverges, the working tree prevents a safe switch, or the branch belongs to ongoing work, report the concrete conflict and get maintainer direction. Explicit instructions to work on an existing branch override new-branch creation; still inspect and report its base relationship without rewriting it. If fetching fails, do not claim main is current.

## Branch naming

When work originates from a tracker issue, the branch name must include the issue identifier so the association is unambiguous. Combine `git-policies` naming (`feature/<topic>`, `fix/<topic>`) with the identifier in the topic segment.

Examples:
- `feature/PT-1-monorepo-scaffold`
- `fix/PT-42-auth-token-validation`

## Task references and infrastructure privacy

Whenever supported, PRs and MRs identify affected tasks. Use safe identifiers, with native closing syntax only when closure is intended and supported.

Never reveal internal URLs or where infrastructure lives in task comments, PR/MR titles, descriptions, comments, or other published change-request text, even on private destinations. Omit internal tracker links, hostnames, IP addresses, private endpoints, cluster addresses, VPN destinations, and revealing log excerpts. Plain task identifiers are sufficient. If an automatic reference would disclose an internal URL, use plain identifier text instead.

Review outgoing text before posting. Preserve refinement substance while removing infrastructure-location details. If this makes the instruction ambiguous, clarify privately before posting. Do not invent public URLs as substitutes.

## Status and closure

An agent never moves an issue to a completed, done, or closed column. Status transitions are the maintainer's decision, not the agent's. When implementation is finished, the agent reports completion and asks whether to open a change request (pull request, merge request, or equivalent) on the Git provider. The agent does not self-merge, self-close, or self-approve.
