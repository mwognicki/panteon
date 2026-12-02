# GitHub Actions guidance

Start at the root [AGENTS.md](../../AGENTS.md) for working conventions and documentation boundaries.

## Ownership

| Entry point | Responsibility |
|---|---|
| [gateway-tests.yml](gateway-tests.yml) | Gateway test checks |
| [publish-images.yml](publish-images.yml) | Shared build identity and application image publishing |
| [publish-chart.yml](publish-chart.yml) | Versioned Helm chart publication to GHCR |
| [deploy-docs.yml](deploy-docs.yml) | Documentation publication |

Workflow YAML owns triggers, permissions, caching, and publishing configuration. [ADR 0005](../../docs/adr/0005-development-builds-and-client-compatibility.md) owns delivery and compatibility decisions; do not restate them here.

## Build orchestration

- [Root Turbo configuration](../../turbo.json) owns the shared metadata task; application Turbo configurations declare build dependencies on it.
- [The metadata generator](../../scripts/build-metadata.ts) owns metadata generation and validation. Keep its inputs and generated outputs aligned with the Turbo task.
- [Change detection](../../scripts/affected-apps.ts) selects Gateway tests and the image matrix before dependency installation. It follows workspace dependencies, compares PRs from their merge base and pushes across the pushed commit range, and conservatively selects all applications when comparison history is unavailable. Shared root configuration and lockfile changes affect all applications; manual dispatch forces selection.
- Application package scripts invoke local build tools. Express prerequisites in Turbo rather than chaining parent-directory scripts into application commands.
- The [gateway](../../apps/gateway/Dockerfile) and [web](../../apps/web/Dockerfile) Dockerfiles invoke the Turbo build pipeline. Preserve that dependency ordering when changing container builds.

For example, `pnpm turbo run build --filter=@panteon/gateway` exercises the gateway build and its prerequisites. When changing this graph, verify task ordering, cache invalidation, restoration of generated metadata, and the affected application and container builds.

Run `node --test scripts/affected-apps.test.ts` when changing selection rules. Keep the lightweight detection job present even when downstream tests or publishing are skipped.

## Registry configuration

The Helm publication workflow uses `scripts/publish-helm-chart.sh` for chart
version selection, packaging, and refusal to overwrite a published OCI version.
Pushes compare `Chart.yaml` versions across the pushed commit range; manual
dispatch retries publication from `main`. Registry errors must stop publication,
not be treated as an absent version. Keep publication serialized.

Chart release instructions belong in the documentation application's
[Helm publication guide](../../apps/docs/content/internals/helm-publication.mdx).

Package visibility and workflow access are configured in [GitHub package settings](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility). Repository linkage does not determine package visibility. Consult that source for registry setup rather than copying its procedures into repository guidance.
