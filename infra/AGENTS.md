# Infrastructure guidance

Start at the root [AGENTS.md](../AGENTS.md) for workspace boundaries and working conventions.

## Docker Compose

`docker-compose/compose.yaml` owns the gateway, web UI, and PostgreSQL deployment. Its
`migrate` service uses the gateway image as a one-shot command. `docker-compose/deploy.sh`
owns install/update ordering: pull images, stop application services, wait for the
database, enable pgvector, run migrations, and start the gateway followed by web.
It stops on failure. Preserve this ordering when changing the flow.

Run `docker compose config --quiet` from `docker-compose/` with the required environment
configured. Validate runtime changes in an isolated Docker Compose project and volume;
never reuse an operator's database for smoke tests. `docker-compose/smoke.sh` checks the
running deployment and requires the current administrator credentials.

Operator instructions belong in the documentation application's
[Docker Compose guide](../apps/docs/content/deployment/docker-compose.mdx). Keep acceptance
evidence in `docs/operations/`, not here.
