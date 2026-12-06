# GitHub Actions guidance

Start at the root [AGENTS.md](../../AGENTS.md) for working conventions and documentation boundaries.

## Ownership

| Entry point                              | Responsibility                                                       |
| ---------------------------------------- | -------------------------------------------------------------------- |
| [gateway-tests.yml](gateway-tests.yml)   | Gateway test checks                                                  |
| [rejewski-tests.yml](rejewski-tests.yml) | Rejewski formatting, lint, types, builds, and Node/browser contracts |
| [publish-images.yml](publish-images.yml) | Shared build identity, application images, and Helm chart publishing |
| [deploy-docs.yml](deploy-docs.yml)       | Documentation publication                                            |

Workflow YAML owns triggers, permissions, caching, and publishing configuration. [ADR 0005](../../docs/adr/0005-development-builds-and-client-compatibility.md) owns delivery and compatibility decisions; do not restate them here.

## Build orchestration

- [Root Turbo configuration](../../turbo.json) owns the shared metadata task; application Turbo configurations declare build dependencies on it.
- [The metadata generator](../../scripts/build-metadata.ts) owns metadata generation and validation. Keep its inputs and generated outputs aligned with the Turbo task.
- [Change detection](../../scripts/affected-apps.ts) selects Gateway tests, Rejewski checks, the image matrix, and chart publication before dependency installation. It follows workspace dependencies, compares PRs from their merge base and pushes across the pushed commit range, and conservatively selects all checks and images when comparison history is unavailable. Shared root configuration and lockfile changes affect all workspaces; manual dispatch forces selection. Deployment-only changes do not rebuild application images.
- Application package scripts invoke local build tools. Express prerequisites in Turbo rather than chaining parent-directory scripts into application commands.
- The [gateway](../../apps/gateway/Dockerfile) and [web](../../apps/web/Dockerfile) Dockerfiles invoke the Turbo build pipeline. Preserve that dependency ordering when changing container builds.

For example, `pnpm turbo run build --filter=@panteon/gateway` exercises the gateway build and its prerequisites. When changing this graph, verify task ordering, cache invalidation, restoration of generated metadata, and the affected application and container builds.

Run `node --test scripts/affected-apps.test.ts` when changing selection rules. Keep the lightweight detection job present even when downstream tests or publishing are skipped.

Gateway checks provide a disposable PostgreSQL service through
`PANTEON_TEST_DATABASE_URL` for transaction/migration integration tests and run
the Signal shell suites with fake clients. The workflow owns their Linux tool
requirements; tests do not contact Signal or an operator database.
The [Gateway task configuration](../../apps/gateway/turbo.json) declares the test
database URL and runs service-backed tests without caching their results.

Rejewski checks run inside the official Playwright image with local headless
Chromium and WebKit. Keep its image version aligned with the package's installed
Playwright version. The package test command builds both module formats before
running Vitest; no remote browser endpoint is needed in this workflow.

## Registry configuration

The shared delivery workflow passes its generated version to
`scripts/publish-helm-chart.sh`, which stamps chart `version` and `appVersion`
during packaging and refuses to overwrite a published OCI version. Preserve the
workflow identity and build counter. Chart-only deliveries run without image
builds; when images are selected, the chart waits for their successful publication.
Registry errors must stop publication, not be treated as an absent version.
Keep publication serialized. Run `node --test scripts/affected-apps.test.ts` when
changing selection rules.

Package visibility and workflow access are configured in [GitHub package settings](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility). Repository linkage does not determine package visibility. Consult that source for registry setup rather than copying its procedures into repository guidance.
