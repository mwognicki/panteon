# GitHub Actions guidance

Start at the root [AGENTS.md](../../AGENTS.md) for working conventions and documentation boundaries.

## Ownership

| Entry point | Responsibility |
|---|---|
| [gateway-tests.yml](gateway-tests.yml) | Gateway test checks |
| [publish-images.yml](publish-images.yml) | Shared build identity and application image publishing |
| [deploy-docs.yml](deploy-docs.yml) | Documentation publication |

Workflow YAML owns triggers, permissions, caching, and publishing configuration. [ADR 0005](../../docs/adr/0005-development-builds-and-client-compatibility.md) owns delivery and compatibility decisions; do not restate them here.

## Build orchestration

- [Root Turbo configuration](../../turbo.json) owns the shared metadata task; application Turbo configurations declare build dependencies on it.
- [The metadata generator](../../scripts/build-metadata.ts) owns metadata generation and validation. Keep its inputs and generated outputs aligned with the Turbo task.
- Application package scripts invoke local build tools. Express prerequisites in Turbo rather than chaining parent-directory scripts into application commands.
- The [gateway](../../apps/gateway/Dockerfile) and [web](../../apps/web/Dockerfile) Dockerfiles invoke the Turbo build pipeline. Preserve that dependency ordering when changing container builds.

For example, `pnpm turbo run build --filter=@panteon/gateway` exercises the gateway build and its prerequisites. When changing this graph, verify task ordering, cache invalidation, restoration of generated metadata, and the affected application and container builds.

## Registry configuration

Package visibility and workflow access are configured in [GitHub package settings](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility). Repository linkage does not determine package visibility. Consult that source for registry setup rather than copying its procedures into repository guidance.
