# Harness delivery

Adapt the operation to the harness while preserving the agreed changes,
commit message, and report.

If the Codex sandbox blocks an authorized operation, retry the same operation
with scoped elevation (`sandbox_permissions: "require_escalated"`). For a
blocked commit, scope the retry to that command and preserve the commit message.
Use the authorized destination for file edits.

[Git policies](../../git-policies/SKILL.md#identity) governs commit identity,
including on an elevated retry.
