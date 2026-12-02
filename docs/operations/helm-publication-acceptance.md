# Helm publication acceptance — PT-30

## Slice 3: Helm publication and final deployment documentation

The maintainer replaced the proposed deployment-test CI with a Helm chart
publication workflow. The implementation publishes versioned OCI chart packages
to GHCR on chart-version changes on `main`, or a manual dispatch from `main`.
It uses `GITHUB_TOKEN` and refuses to overwrite an existing version.

Validated locally on 2026-12-02:

| Check | Result |
|---|---|
| Package and push to a disposable OCI registry | Chart `0.1.0` published successfully using the publication helper. |
| Pull the published chart | Helm pulled version `0.1.0` with the same OCI digest reported by the push. |
| Existing-version guard | A second publication of version `0.1.0` was refused. |
| Registry failures | HTTP 401 and 503 fixtures both stopped publication before packaging/pushing; the bearer header was supplied. |
| Automatic version selection | An unchanged version was skipped; initial chart addition and an initial push were selected. |
| Manual dispatch | Selected publication independently of the version-change comparison. |
| Shell syntax | Publication helper passed Bash syntax checking. |
| Documentation application | `pnpm docs:build` passed with OCI installation instructions, publication guidance, and the deployment overview. |

The local registry was removed after testing. No package was published to GHCR
during implementation. The GitHub Actions run and repository package access
configuration remain to be exercised after merge; local checks do not claim a
successful authenticated GHCR publication.

No deployment-test CI, Helm lint/template suite, or MikroORM replay tests were
added. The operator overview recommends Docker Compose or Helm and advises
against full bare-host deployments, including unmanaged host Node.js runtimes.

The operator-facing workflow is in the [Helm guide](../../apps/docs/content/deployment/helm.mdx);
release procedures are in [Internals](../../apps/docs/content/internals/helm-publication.mdx).
