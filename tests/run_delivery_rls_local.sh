#!/usr/bin/env bash
# Disposable container: no network, no host mounts, never connect to live Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."
container=$(docker run --pull=never --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16-alpine)
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT
for i in $(seq 1 40); do if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then break; fi; sleep 0.25; done
sql(){ docker exec -i "$container" psql -X -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 "$@"; }
sql >/dev/null <<'SQL'
create role authenticated noinherit; create role anon noinherit;
create schema auth; grant usage on schema auth to authenticated,anon; grant usage on schema public to authenticated,anon;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
SQL
sql < supabase/migrations/20261112063358_guild_needs_matching_20261112.sql >/dev/null
sql < supabase/migrations/20261112064952_guild_need_private_chat_20261112.sql >/dev/null
if [ "$#" -gt 0 ]; then sql < "$1" >/dev/null; fi
sql < tests/guild_delivery_rls.sql
