# Infrastructure guidance

Start at the root [AGENTS.md](../AGENTS.md) for workspace boundaries and working conventions.

## Docker Compose

`docker-compose/docker-compose.yaml` owns the gateway, web UI, PostgreSQL, and an optional
Redis-compatible backend named `queue`, under the `queue` profile. Its
`migrate` service uses the gateway image as a one-shot command. The operator guide
owns install/update commands using ordinary Docker Compose. Preserve database
readiness, pgvector setup on new and existing volumes, and successful migrations
before application startup. Updates stop web and gateway before schema changes;
start gateway followed by web only after migrations succeed. Required-service
failures block subsequent steps; optional backend pull/start failures do not.
Redis has no Gateway startup dependency.

`signaldata` is Gateway's dedicated Signal account volume, mounted at
`/var/lib/signal-cli`. Keep it attached independently of the image's optional
signal-cli executable and the gateway-wide sending preference. The migration
service does not mount it.

Run `docker compose config --quiet` from `docker-compose/` with the required environment
configured. Validate runtime changes in an isolated Docker Compose project and volume;
never reuse an operator's database for temporary runtime checks. Do not ship test
scripts as deployment assets or require them in operator installation flows.

Operator instructions belong in the documentation application's
[Docker Compose guide](../apps/docs/content/deployment/docker-compose.mdx).

## Helm

`charts/panteon/` deploys the gateway, web UI, PostgreSQL, and an optional
Redis-compatible queue backend, disabled by default. The gateway uses one replica
and the Recreate strategy: its database readiness/extension init container runs
before the migration init container, then the gateway starts.
MikroORM owns migration tracking. Do not add migration replay tests.

The chart retains its managed credentials Secrets and data PVCs on uninstall.
Secret lookup must preserve credentials across upgrades. Values
accept an existing Secret or PVC when the operator owns those resources.

Gateway's Signal claim is a retained, single-writer PVC configured through
`gateway.signal.persistence`, independent of runtime opt-in and CLI inclusion.
Only the Gateway container mounts it. Its pod filesystem group supports the
non-root Gateway user; preserve the one-replica/Recreate contract.

The queue uses a separate retained Secret and PVC. Its connection settings go only
to the Gateway container, with optional password references; database readiness
and migrations remain independent of Redis. Do not make Redis readiness a
Gateway startup gate. `queue.enabled` controls the bundled workload; an external
backend uses `queue.external` and `queue.existingSecret` instead. Backend resources
use `PASSWORD`; Gateway receives the same Secret value as `QUEUE_PASSWORD`.

Gateway and web Ingresses use the Tailscale operator shape; PostgreSQL and the
queue each have an optional additional LoadBalancer Service. Exposure is disabled
by default. Chart resources do not provision cluster infrastructure or StorageClasses.

Validate deployment behavior with temporary runtime checks against an isolated
Helm install. Do not ship test pods or require test commands in installation flows.
Do not run mechanical chart validation (lint, template checks, or unit tests).
For deployment smoke tests, select Longhorn storage configured with one replica.
Never record cluster context, addresses, hostnames, or identifying output in the
issue tracker or public repository. Operator instructions for access, credentials,
persistent data, and updates belong in the
[Helm guide](../apps/docs/content/deployment/helm.mdx).
