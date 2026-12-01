# Application containers

Build from the repository root. Both Dockerfiles use Node 22 on Debian, run as the `node` user, and listen on port 3000 by default. The initial target is Linux AMD64.

Supply the same positive build number and full commit SHA to both builds. The [build metadata contract](../technical/build-metadata.md) describes these inputs. Build arguments contain public source identity, never application secrets.

```sh
docker build --platform linux/amd64 \
  --build-arg PANTEON_BUILD_NUMBER=42 \
  --build-arg PANTEON_SOURCE_SHA="$(git rev-parse HEAD)" \
  -f apps/gateway/Dockerfile -t panteon-gateway:0.0.0-dev.42 .
docker build --platform linux/amd64 \
  --build-arg PANTEON_BUILD_NUMBER=42 \
  --build-arg PANTEON_SOURCE_SHA="$(git rev-parse HEAD)" \
  -f apps/web/Dockerfile -t panteon-web:0.0.0-dev.42 .
```

The build context excludes local environment files, credentials, dependencies, and generated build output. Gateway packages compiled code, production dependencies, and compiled migrations. Web packages Nitro's self-contained `.output` directory; see [ADR 0006](../adr/0006-web-node-runtime.md).

## Web

```sh
docker run --rm -p 3000:3000 panteon-web:0.0.0-dev.42
```

`HOST` defaults to `0.0.0.0`; `PORT` defaults to `3000`. Check `/` for the rendered page and `/build-metadata.json` for the embedded version and source identity.

## Gateway

Prepare runtime environment variables using `apps/gateway/.env.example`: PostgreSQL settings, JWT secrets, and primary-user configuration. Pass secrets at runtime with an environment file or the deployment platform's secret mechanism.

Run migrations explicitly against the intended database before starting the application:

```sh
docker run --rm --env-file /path/to/gateway.env \
  panteon-gateway:0.0.0-dev.42 node dist/migrate.js
docker run --rm --env-file /path/to/gateway.env -p 3000:3000 \
  panteon-gateway:0.0.0-dev.42
```

The database must be reachable from the container. `localhost` inside a container is not the host database. The gateway starts only after its configured database is available and the schema is migrated. Container startup does not automatically migrate the database. Check `GET /health` after startup.

Publishing and deployments are separate steps; building an image does not perform either operation.
