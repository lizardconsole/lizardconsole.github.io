# Lizard settings

## Metadata and cache

| Setting                         | Values                                                                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LIZARD_METADATA_URL`           | unset = `./data/lizard.sqlite`; `sqlite://…`; `postgres://user:pass@host:5432/db` (`?sslmode=`, `?schema=lizard` for a dedicated schema; PgBouncer must forward `options`) |
| `LIZARD_METADATA_POOL_MAX_SIZE` | Postgres connections per instance, default `10`                                                                                                                            |
| `LIZARD_CACHE_URL`              | unset = SQLite in the temp dir; `sqlite://./data/cache.sqlite`; `redis://[:pw@]host:6379[/db]`, `rediss://…`                                                               |
| `LIZARD_QUERY_STALE_SECONDS`    | serve expired panel results while refreshing, default `86400`, `0` off                                                                                                     |

Postgres metadata is required for several instances (migrations take an advisory lock). Without Redis, connection edits reach other instances only after restart. No built-in copy between SQLite and Postgres.

## DuckDB engine (DuckDB 2.0.0)

`LIZARD_DUCKDB_URL`: `memory://` (default), `file:///app/data/duckdb` (spill large joins to disk), or a DuckDB 2.0.0+ server `http(s)://:<token>@host:port` (start with `duckdb -serve`; needs a port and token, no path or query; the server must reach the databases itself). Queries with file connections always run in-process.

## Storage, Delta Lake and files

Settings → Storage (admins): S3 or S3-compatible `s3://bucket/` (key/secret, optional region, endpoint, URL style), GCS `gs://bucket/` (HMAC key), Azure `az://container/` or `abfss://container@account.dfs.core.windows.net/` (connection string), local folder (needs `LIZARD_DATA_ROOT`, a `file://` URL, and stays inside it). Secrets are encrypted with the key.

Connections to a storage: `delta://<storage>/<path>`, `iceberg://<storage>/<path>`, `duckdb://<storage>/<path>`, read-only. Layout `?layout=flat` (default, tables directly in the folder), `recursive` (any depth, names joined with `_`), `hive` (parent folders become schemas, `.db` dropped). Table lists are cached for `LIZARD_LAKE_TABLES_CACHE_TTL_SECONDS` (default `14400`). Lake tables need a key set in Lizard to open single rows. DuckDB files: Parquet, CSV, TSV, JSONL in place; JSON, XLSX (each sheet a table), Avro copied once; SQLite and DuckDB opened read-only; GeoJSON and other spatial formats via the spatial extension; `.gz`/`.zst` for CSV, TSV and JSON. No `.xls`.

Browser uploads: `LIZARD_STORAGE_URL` = `file://./data` or `s3://<key>:<secret>@<host>/<bucket>?region=&use_ssl=false&url_style=path&prefix=`.

## LLM

`LIZARD_LLM_URL=https://:<api-key>@<host>/<path>?model=<model>&provider=<anthropic|openai|google|deepseek>&api=<responses|chat>`. `model` is required; `provider` is detected on official hosts, required elsewhere; `api` is OpenAI only. Examples: `https://:<key>@api.anthropic.com/v1?model=claude-sonnet-5`, `http://localhost:11434/v1?provider=openai&api=chat&model=llama3.1:8b`. Gateways that fail with "Invalid JSON response" need `api=chat`.

## Single sign-on

`LIZARD_AUTH_MODE` `password` | `sso` | `hybrid` (default `password`, or `sso` when `LIZARD_SSO_URL` is set). `LIZARD_SSO_URL=https://CLIENT_ID:CLIENT_SECRET@<issuer>?name=…&domain=…`; redirect URI `<Lizard URL>/api/auth/sso/callback`.

The ID token's `roles` claim maps to teams: `admin`, or `<team>:reader|editor|manager` using the team's name, case-sensitive. Memberships are replaced at each sign-in; a sign-in matching no team is refused.

- Entra ID: issuer `https://login.microsoftonline.com/<tenant>/v2.0` (keep `/v2.0`); app roles assigned to users; enable the `email` claim.
- Okta: issuer `https://<org>.okta.com/oauth2/default`; add a `roles` claim to the ID token.
- Keycloak: issuer `https://<host>/realms/<realm>`; client roles plus a User Client Role mapper named `roles`, added to the ID token.
- Google can't send roles.

Sessions: `LIZARD_SSO_SESSION_TTL_DAYS` (default `1`), `LIZARD_PASSWORD_SESSION_TTL_DAYS` (default `30`).

## Other

| Setting                                                                                          | Meaning                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `LIZARD_FEATURES`                                                                                | `import`, `export`, `backup`, or `none`, comma-separated, no spaces; default `import,export`. Backup includes password hashes and restores only with the same key. |
| `LIZARD_ADMIN_PASSWORD`, `LIZARD_ADMIN_EMAIL`                                                    | Create or reset this admin on every start (email lowercase, default `admin@lizard.local`)                                                                          |
| `LIZARD_COOKIE_SECURE`                                                                           | `true` in production                                                                                                                                               |
| `LIZARD_PUBLIC_URL`                                                                              | Public URL when proxies don't forward headers                                                                                                                      |
| `LIZARD_HISTORY_MAX_REVISIONS`                                                                   | Revisions kept per row, default `10`                                                                                                                               |
| `LIZARD_LOG_LEVEL`                                                                               | `fatal` … `trace`, `silent`; default `info`                                                                                                                        |
| `LIZARD_LOG_QUERIES`, `LIZARD_LOG_QUERY_PARAMS`, `LIZARD_LOG_AI_CALLS`                           | Debug logging (needs `debug`)                                                                                                                                      |
| `LIZARD_AUDIT_READ_RETENTION_DAYS`, `LIZARD_AUDIT_WRITE_RETENTION_DAYS`, `LIZARD_AUDIT_MAX_ROWS` | Audit retention: `30`, `365`, `1000000`                                                                                                                            |

More tuning settings exist (timeouts, page loading, logging). Check the Configuration section of the Lizard README for an exact name before using one that is not listed here.
