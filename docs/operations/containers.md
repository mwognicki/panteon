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

## Publishing from main

The `Publish Images` workflow builds and publishes both applications on pushes to `main`. It can also be dispatched manually against `main`; runs selected against another branch skip publishing. It uses the repository's `GITHUB_TOKEN` with package write permission, so no additional registry secret is required for repository-linked packages.

Images are named `ghcr.io/<owner>/<repository>-gateway` and `ghcr.io/<owner>/<repository>-web`, with lowercase repository names. Each run publishes:

- `0.0.0-dev.N`, where `N` is the delivery workflow run number shared by both images.
- `sha-<full-commit-sha>`, identifying the source commit.
- `latest`, promoted from the built image digest only if the source commit is still the current `main` commit.

Retries retain the run number. A new manual run allocates a new number, even for the same commit. Rebuilding the same commit can replace its SHA tag; use the version tag or digest to identify a particular run. Main publishing runs are serialized with `queue: max`, allowing up to 100 pending runs instead of replacing earlier pending runs. Re-running an older commit does not roll `latest` back to that commit. Gateway and web publish independently; a failed image build is not promoted, and the other image can succeed.

Buildx caches intermediate layers in GitHub Actions with separate gateway and web scopes. Container builds receive the same run number and commit SHA used by the shared metadata job. The workflow targets only `linux/amd64` and does not deploy the images or create formal releases.

GitHub documents the queue behavior in [workflow concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency#example-queueing-multiple-pending-runs).

### First publication: public package visibility

GitHub creates new container packages as private, even when the source repository is public. After the first successful publication, open each package's **Package settings**, then **Change visibility**, and select **Public**. Do this for both application packages. The source label links each package to the repository but does not make it public. Existing public packages retain their visibility on subsequent pushes. See [GitHub's visibility instructions](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility).

Confirm public access by pulling the version tag from a Docker client without GHCR credentials. For an existing package that was published outside this repository's workflow, grant this repository access under **Manage Actions access** before publishing with `GITHUB_TOKEN`.

Publishing and deployments are separate steps; this workflow publishes without deploying.
