# Helm acceptance — PT-30

## Slice 2: Helm chart and operator guide

Validated chart version `0.1.0` on 2026-12-02 with an isolated release and
operator-owned test values. Application images used the chart's public gateway
and web repositories; PostgreSQL used `pgvector/pgvector:0.8.7-pg18-bookworm`.
No environment-specific addresses, names, credentials, or raw cluster output are
included in this record.

| Runtime check | Result |
|---|---|
| Install and readiness | PostgreSQL, gateway, and web became ready. The gateway's database readiness and migration init containers completed before gateway startup. |
| Repository/tag values | The final chart was deployed with separate `image.repository` and `image.tag` values for all three components. |
| Application smoke (`helm test`) | Passed PostgreSQL 18 validation, an actual pgvector distance query, gateway health, the web page, and database-backed login through the web proxy. |
| Optional web and gateway Tailscale Ingresses | Both private HTTPS endpoints returned HTTP 200. |
| Optional PostgreSQL Tailscale LoadBalancer | An authenticated database connection through the private Service passed PostgreSQL/version and vector checks. |
| Storage | The PVC bound through Longhorn with `numberOfReplicas` set to `1`. |
| Uninstall and cleanup | Uninstall retained the managed credentials Secret and PVC. The disposable test namespace was then removed, including retained test data and the smoke pod. |
| Documentation application | `pnpm docs:build` passed with the Helm guide and navigation links. |

The runtime smoke query uses a named SQL dollar-quote delimiter because
Kubernetes reduces `$$` in command arguments before the shell sees them; see the
[dependency reference](../references/kubernetes.md).

Per maintainer instruction, no Helm lint, template validation, or unit tests were
run. MikroORM migration replay was not tested. No production deployment CI was
added in this slice.

## Next slice

Deployment CI and final documentation belong to slice 3. Future deployment
documentation should recommend Docker Compose or Helm and discourage installing
the full stack directly on the host, including bare-host PostgreSQL and unmanaged
Node.js runtimes, because of host service and runtime conflicts.

Operator instructions are maintained in the documentation application's
[Helm guide](../../apps/docs/content/deployment/helm.mdx).
