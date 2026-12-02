# Issue-tracker kickoff

Issue-tracker kickoff is a special case of either an implementation plan in slices or an instruction-driven run. It extends the selected [slice lifecycle](slice-lifecycle.md) or [instruction-driven run](instruction-driven-runs.md) with a tracker kickoff and rules for interacting with the original issue, retaining that flow's approval boundaries.

The maintainer can choose either implementation flow for tracker-originated work or for work they initiate directly. Apply the tracker kickoff when the work originates from an issue.

## Understanding checkpoint

At kickoff, resolve the project's columns and move the original task to its started column (In Progress) before researching the task or checking understanding with the maintainer. The understanding checkpoint already counts as work in progress.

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

## Validation and delivery

For sliced implementations, follow the [verification timing](slice-lifecycle.md#verification-timing): defer routine checks and tests until all changes are implemented, then run the required validation before pushing and opening the PR/MR. Earlier checks need a concrete reason to proceed safely or resolve uncertainty; avoid repeated validation between slices. Instruction-driven runs retain their own [testing and approval rules](instruction-driven-runs.md#the-contract).

When implementation and required validation are finished, report the result and ask whether to push and open a change request (pull request, merge request, or equivalent) unless the maintainer has already authorized those actions. An explicit [implementation hold](#putting-implementation-on-hold) uses its own preservation and validation rules.

## Putting implementation on hold

When the maintainer explicitly puts an implementation on hold, preserve the
work as it stands and stop implementation. This applies to either a sliced
implementation or an instruction-driven run.

1. **Commit everything as it stands.** Include all current implementation
   work, following [git-policies](../../git-policies/SKILL.md) for identity and
   commit conventions. If mandatory mechanical checks, such as Git hooks,
   fail, make only the minimum changes needed to pass them and retry the
   commit. Do not bypass those checks or expand the work into repairing the
   implementation.
2. **Preserve it remotely.** The hold request authorizes pushing the committed
   work to the feature branch on GitHub or GitLab. The repository may remain
   faulty and the implementation incomplete; neither blocks this preservation
   push. This is an exception to normal operational-state and final-validation
   requirements, and does not authorize merging or approving the work.
3. **Record why on the original issue.** Read the existing discussion and add
   a comment explaining what went wrong, why work
   is on hold, and the context that led to the decision. Include the
   maintainer's stated reasons and known implementation shortcomings
   faithfully; do not invent a cause. Follow the
   [tracker privacy rules](#task-references-and-infrastructure-privacy).
4. **Report and stop.** Confirm the commit, push, and saved issue comment, or
   report concrete blockers and anything not preserved. Leave the issue
   unfinished; a hold is not completion. Do not resume implementation without
   a new maintainer instruction.

If the minimum mechanical fix cannot be completed, or the commit, push, or
issue comment fails, report the blocker instead of claiming the hold procedure
succeeded. Preserve the local work and stop further implementation.

## Merge verification and completion

After the authorized push and opening of the PR/MR, checking its merge status with the Git provider is a standard final step. No separate maintainer request is required. Honor any maintainer-requested wait or timeout before checking.

If the PR/MR is still open or closed without merging, report that state and leave the task unfinished. Neither state confirms a merge or authorizes moving the task to Done.

Once the Git provider confirms the associated PR/MR is merged:

1. Move the original task to the project's completed column (Done).
2. Inspect the local working tree and branch state, preserving unrelated local work.
3. Check out main and use `git pull` to synchronize local main with the current origin/main head.

Do not reset, discard, stash, rebase, or overwrite unrelated work to force checkout or synchronization. If local changes, divergence, a failed pull, or another concrete blocker prevents safe completion, report it and what remains; do not claim main is synchronized until it is. A cleanup blocker does not undo the confirmed merge or the task's completed transition.

The maintainer retains ownership of merging and approval. This confirmed-merge completion rule does not authorize the agent to self-merge or self-approve.
