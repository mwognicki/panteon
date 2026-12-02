#!/bin/sh
# Verify a running Docker Compose deployment without printing credentials/tokens.
set -eu
cd -- "$(dirname -- "$0")"

docker compose exec -T postgres sh -ec 'exec psql --set ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB"' <<'SQL'
DO $$
BEGIN
  IF current_setting('server_version_num')::integer / 10000 <> 18 THEN
    RAISE EXCEPTION 'Expected PostgreSQL 18';
  END IF;
  IF ('[1,2,3]'::vector <-> '[1,2,3]'::vector) <> 0 THEN
    RAISE EXCEPTION 'Unexpected vector distance';
  END IF;
END
$$;
SQL

docker compose exec -T -e SMOKE_EMAIL -e SMOKE_PASSWORD gateway node --input-type=module <<'JS'
import assert from 'node:assert/strict';

const health = await fetch('http://127.0.0.1:3000/health', { signal: AbortSignal.timeout(10000) });
assert.equal(health.status, 200);
assert.equal((await health.json()).status, 'ok');

const page = await fetch('http://web:3000/', { signal: AbortSignal.timeout(10000) });
assert.equal(page.status, 200);

const login = await fetch('http://web:3000/api/graphql', {
  method: 'POST',
  signal: AbortSignal.timeout(10000),
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'mutation($input: LoginWithPasswordInput!) { loginWithPassword(loginWithPasswordInput: $input) { accessToken } }',
    variables: { input: {
      email: process.env.SMOKE_EMAIL || process.env.USERS_DEFAULT_EMAIL,
      password: process.env.SMOKE_PASSWORD || process.env.USERS_DEFAULT_PASSWORD,
    } },
  }),
});
assert.equal(login.status, 200);
const result = await login.json();
assert.ok(!result.errors, 'Login through the web proxy failed; check current administrator credentials and gateway/database connectivity.');
assert.ok(result.data?.loginWithPassword?.accessToken, 'Login returned no access token.');
console.log('Docker Compose smoke checks passed: PostgreSQL 18, pgvector, gateway health, web UI, and database-backed login through the web proxy.');
JS
