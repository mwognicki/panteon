# Docker Compose acceptance — PT-30

## Slice 1: Docker Compose deployment and operator guide

Validated on 2026-12-02 using an isolated Docker Compose project and newly built
gateway/web application images from source commit
`da3c18ed4580d588ed54d640876a7d42759ea8a5`, with local build number `30`.
The application source was unchanged by this slice. PostgreSQL used
`pgvector/pgvector:0.8.7-pg18-bookworm`.

| Check | Result |
|---|---|
| Application container builds | Both images built with the existing Dockerfiles and required build metadata arguments. |
| Shell syntax and Docker Compose configuration | Passed. Required secrets were generated in an ignored configuration file. |
| Fresh deployment through `deploy.sh --no-pull` | Database became healthy, pgvector was enabled, bundled migrations ran, then gateway and web became healthy. |
| `smoke.sh` | Passed PostgreSQL 18 validation, an actual vector query, gateway health, web page response, and database-backed login through the web proxy. No credentials or tokens printed. |
| Host access and service exposure | Web returned HTTP 200 on its loopback port. Gateway and PostgreSQL had no published host ports. |
| Documentation application build | `pnpm docs:build` passed, including generated deployment navigation and internal links. |

The maintainer directed us to rely on MikroORM's existing migration tracking.
Migration replay on an existing database was not tested. No ORM behavior tests
were added. The deployment script's ordering and stop-on-error behavior are
explicit in its shell commands; this record does not claim an injected migration
failure or a completed persistence/recovery test.

The disposable test containers and database volume were removed after the checks.

## Remaining task scope

The Helm chart, gateway migration init container, and deployment CI belong to
later slices. Kubernetes migration tracking and rollback claims must not be
inferred from the Docker Compose checks above.

Operator instructions are maintained in the documentation application's
[Docker Compose guide](../../apps/docs/content/deployment/docker-compose.mdx).
