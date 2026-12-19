---
name: lizard-setup
description: Deploy and configure Lizard Console, the self-hosted data console for Postgres, MySQL, MongoDB and Delta Lake. Use when installing Lizard with Docker, Docker Compose or Node; writing its .env or docker-compose.yml; choosing SQLite or Postgres for metadata, SQLite or Redis for cache, or an in-memory, disk-spilling or server DuckDB engine; connecting an LLM provider; setting up single sign-on (Entra ID, Okta, Keycloak); registering S3, GCS, Azure or local storage; enabling backup; or debugging a Lizard install that won't start.
---

# Lizard setup

Lizard Console is one Next.js process (Docker image `ghcr.io/lizardconsole/lizard:latest`, port `3111`, state in `/app/data`, health check at `/api/health`). Everything is configured with environment variables. Your job is usually to produce a `.env`, a `docker run` command or a `docker-compose.yml`, and to explain any choice the user has to make.

## Rules that are easy to get wrong

1. **`LIZARD_ENCRYPTION_KEY` is the only required setting.** Any random string works. It encrypts stored database passwords and storage credentials. Generate it once and never change it: a new key can't decrypt anything saved under the old one, so every connection password would have to be re-entered. Never generate it inside a run command (`-e LIZARD_ENCRYPTION_KEY=$(…)`), because that makes a new key on every start.
2. **AI is optional.** Without `LIZARD_LLM_URL` everything except AI features works.
3. **Settings that take a path are URLs**: `sqlite:///abs/path`, `sqlite://./rel/path`, `file:///abs/dir`, `file://./rel/dir`. Write `#`, `?` and `%` in paths as `%23`, `%3F`, `%25`. Credentials go in the URL's user and password slots; percent-encode `@ : / ? # %` inside them.
4. **Values are used exactly as written.** An empty value (`X=`) or a stray space (`LIZARD_FEATURES=import, export`) stops startup with an error naming the setting. To use a default, leave the setting out entirely.
5. **Durations are milliseconds** unless the name ends in a unit (`_SECONDS`, `_DAYS`). Switches take `true`/`false`/`1`/`0`; choices are lowercase.
6. **Lizard never writes DDL or its own state to the user's databases.** The one exception is the index doctor, which runs `CREATE INDEX` only when a user with write access clicks Apply.

## Choosing a deployment

| Need                                    | Choose                                                               |
| --------------------------------------- | -------------------------------------------------------------------- |
| Try it or run one instance              | Docker with SQLite metadata and in-memory DuckDB (the defaults)      |
| Several replicas behind a load balancer | Postgres metadata + Redis cache + S3/GCS/Azure for uploads           |
| Large cross-database joins              | `LIZARD_DUCKDB_URL=file:///app/data/duckdb` so queries spill to disk |
| Federation on its own machine           | A DuckDB server (`LIZARD_DUCKDB_URL=https://:<token>@host:port`)     |
| Company sign-in                         | `LIZARD_SSO_URL` (OpenID Connect)                                    |

Read the matching reference before writing config:

- [references/deployment.md](references/deployment.md): Docker, Docker Compose, Node, production checklist
- [references/databases.md](references/databases.md): connecting Postgres, MySQL and MongoDB, and the credentials each needs
- [references/metadata-and-cache.md](references/metadata-and-cache.md): `LIZARD_METADATA_URL`, `LIZARD_CACHE_URL`, running several instances
- [references/storage.md](references/storage.md): Settings → Storage, Delta Lake, Iceberg, DuckDB files, `LIZARD_STORAGE_URL` uploads
- [references/duckdb.md](references/duckdb.md): `LIZARD_DUCKDB_URL` modes and the DuckDB server
- [references/llm.md](references/llm.md): `LIZARD_LLM_URL` for every provider and gateway
- [references/sso.md](references/sso.md): sign-in modes, OIDC, the `roles` claim, provider recipes
- [references/configuration.md](references/configuration.md): every other setting, optional features, logging, audit retention

## Minimal working install

```sh
echo "LIZARD_ENCRYPTION_KEY=<a random string>" > .env
docker run -d --name lizard -p 3111:3111 --env-file .env -v lizard_data:/app/data ghcr.io/lizardconsole/lizard:latest
```

Then open `http://localhost:3111`. The first visitor creates the admin account (or set `LIZARD_ADMIN_PASSWORD` for an unattended install). Connections are added in the UI under Settings → Connections, not in environment variables.

## When Lizard won't start

Startup errors name the setting at fault. The common causes:

- `LIZARD_ENCRYPTION_KEY` missing.
- An empty or space-containing value; remove the setting or fix the value.
- An invalid `LIZARD_LLM_URL` (missing `model`, or a non-official host without `provider`).
- `LIZARD_AUTH_MODE=sso` or `hybrid` without `LIZARD_SSO_URL`, or `password` with it set.
- A `LIZARD_DUCKDB_URL` server URL with no port, a short or missing token, a path, or query parameters.
- An unknown name in `LIZARD_FEATURES`.
