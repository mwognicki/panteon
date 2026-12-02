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
if [ "$pull" = true ]; then
  docker compose pull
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
