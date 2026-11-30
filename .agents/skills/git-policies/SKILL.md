---
name: git-policies
description: Load before branch creation, commit, or merge. Governs feature, fix, and quick-fix branch naming, slice-to-branch mapping, existing-branch preservation, and merge strategy.
---

# git-policies

How an agent uses git when working with a maintainer. Project-agnostic.
Governs branch naming, the relationship between slices and branches,
and merge strategy. Does not write code.

## Branch naming

New branches use `feature/<topic>`, `fix/<topic>`, or
`quickfix/<topic>` — kebab-case, lowercase, no version numbers or
slice numbers. The topic names the feature or concern, not the slice.

| Pattern | Example |
|---|---|
| `feature/<topic>` | `feature/auth-redesign`, `feature/env-config` |
| `fix/<topic>` | `fix/auth-token-validation`, `fix/queue-recovery` |
| `quickfix/<topic>` | `quickfix/login-password-audience`, `quickfix/health-timeout` |

- Use `feature/<topic>` for feature development and planned changes.
- Use `fix/<topic>` for extensive corrections that require substantial rewriting or
  several slices.
- Use `quickfix/<topic>` for small corrections with a narrow implementation surface.
- Preserve an existing `feat/<topic>` or `chore/<topic>` branch created by someone else;
  do not rename it solely to satisfy this policy.

- `<topic>` is short, descriptive, kebab-case.
- No `feature/slice-1`, `feature/auth-slice-2`, etc. The slice is
  a commit, not a branch.

## Slices and branches

**A slice is a commit, not a branch.**

The unit of work is a slice (code → docs → commit). Multiple
slices land on the same branch as separate commits. A branch
collects related slices that together form a feature or concern.

### The rule

- **One branch per feature**, not one branch per slice.
- **One commit per slice** on that branch.
- A branch with exactly one commit is acceptable only when the
  feature is genuinely one slice. If the next slice is on the same
  feature, it lands on the same branch.
- Do not create a new branch for each slice. That produces a chain
  of single-commit branches, each merged separately — pointless
  noise in the git log and extra merge overhead for no benefit.

### When to create a new branch

Create a new branch when the work is a **different feature or
concern**, not when it is the next slice of the same feature.

Example: `feature/auth-redesign` contains the redesign slice and
the DB-backed validate slice. A separate `feature/pg-required-
health-check` branch is correct because PostgreSQL health check is
a different concern.

### When to stay on the current branch

Stay on the current branch when the next slice is part of the same
feature or concern, even if it could theoretically be independent.

Example: token hashing → migration squash → dep bumps are all part
of the auth-token feature. They land on the same branch as
separate commits.

## Merge strategy

- Merge to `main` with `git merge --no-ff` to preserve the branch
  topology.
- The maintainer approves merges. The agent does not self-merge
  (explicit maintainer instruction to merge is the green light,
  not the agent's own decision).
- After merge, the agent stays on `main` unless the maintainer
  directs otherwise.
- Delete merged branches only when the maintainer asks.

## Code review threads

The entity that implements code review comments is never allowed to
resolve them. Resolving is the code reviewer's act, exclusively —
strictly enforced, no exceptions for trivial threads or "obviously
done" fixes.

Replies follow the same economy: **the reply is the code.** When the
implementation lands as code (the normal case), no follow-up note is
posted at all — a comment saying "done, and here is how" restates what
the diff already says and what was requested. A textual reply is
appropriate only when:

- the review comment was a question, or
- no code implements it (answer, reasoning, or a decision instead).



## Merge requests and work items

A merge request that implements or addresses a GitLab work item
(issue, epic, task) includes the closing flag for each related work
item in the MR description, so the work item auto-closes on merge.

The flag is `Closes #<iid>` (GitLab work item IID). Multiple work
items get one line each, or a comma-separated list:
`Closes #18, Closes #20`.

The agent includes these flags when it creates or drafts MRs. When
the maintainer creates the MR, the agent surfaces the flags in the
slice report so the maintainer can paste them in.

## What this skill does not do

- It does not override the maintainer's explicit instruction. If
  the maintainer says "new branch for this slice", create one.
- It does not govern commit message format — that is owned by the
  project's coding conventions or the `maintainer-interaction`
  skill's slice lifecycle.
- It does not govern release tagging, changelog generation, or
  continuous integration.

## Forgotten files

When a file that belongs to a just-landed commit was missed (e.g.
`Cargo.lock` after a `Cargo.toml` version bump), add a short
**follow-up commit** carrying the missing file. Do not stash,
rebase, or `--amend` the landed commit to fold it in — the
history rewrite costs more than the missed file is worth, and
the follow-up commit is trivially reviewable on its own.

The follow-up message names what it completes and points back:
`chore: update Cargo.lock for catalog-adapters 0.0.0 — follow-up
to <sha>`.

## Identity

Pass nothing to `git commit` regarding the author. Let git
resolve identity from the host (`git config --get user.name` /
`user.email`) and use it. Never pass `-c user.name=... -c
user.email=...`, never pass `--author=...`, never invent a
name-and-email pair to attach to a commit. The agent commits
as the human whose machine it runs on — the host git identity
is that human's identity, by construction.

### Sequence on every commit

1. Invoke `git commit` with no identity flags. No `-c user.*`,
   no `--author=`, no environment-variable overrides.
2. If git rejects with "Please tell me who you are" (i.e. the
   host identity is unset for `user.name` or `user.email`),
   **stop**. Do not invent a value. Do not fall back to a
   fabricated name. Ask the maintainer what identity to use,
   or whether they want to run `git config` themselves so the
   next attempt resolves cleanly.
3. If git accepts the commit, the author on the resulting
   commit must come from the host config — verify with
   `git log -1 --format='%an <%ae>'` if there is any doubt.
   A fabricated author on a landed commit is a slice-lifecycle
   bug; rewrite with `git commit --amend --author=...` against
   the maintainer's real identity before reporting.

The host machine always has a git identity configured in
practice. The fall-through-to-host step is not optional.
