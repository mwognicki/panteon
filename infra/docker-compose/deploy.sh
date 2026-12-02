#!/bin/sh
# Install or update from this directory's .env. Failed migrations block app startup.
set -eu
cd -- "$(dirname -- "$0")"

pull=true
case "${1:-}" in
  "") ;;
  --no-pull) pull=false; shift ;;
  *) echo "Usage: $0 [--no-pull]" >&2; exit 2 ;;
esac
if [ "$#" -ne 0 ]; then
  echo "Usage: $0 [--no-pull]" >&2
  exit 2
fi

docker compose config --quiet
queue_enabled=false
for service in $(docker compose config --services); do
  if [ "$service" = queue ]; then queue_enabled=true; fi
done

if [ "$pull" = true ]; then
  docker compose pull postgres migrate gateway web
  if [ "$queue_enabled" = true ]; then
    docker compose pull queue || echo "Warning: optional queue backend image could not be pulled; continuing deployment." >&2
  fi
fi

if [ "$queue_enabled" = true ]; then
  docker compose up -d --no-deps queue || echo "Warning: optional queue backend could not be started; continuing deployment." >&2
fi

# Updates deliberately pause requests while migrations change the schema.
docker compose stop web gateway
docker compose up -d --wait --wait-timeout 120 postgres
# The image's init scripts only run on an empty volume. Reconcile existing DBs too.
docker compose exec -T postgres sh -ec 'exec psql --set ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --file /deployment/enable-vector.sql'
docker compose run --rm --no-deps -T migrate

# Migrations just ran successfully. Do not let up start the dependency again.
docker compose up -d --wait --wait-timeout 120 --no-deps gateway
docker compose up -d --wait --wait-timeout 120 --no-deps web
