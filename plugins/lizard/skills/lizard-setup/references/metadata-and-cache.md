# Metadata database and cache

Lizard keeps three kinds of state:

- **Metadata** (`LIZARD_METADATA_URL`): connections, users, teams, overrides, virtual relationships, saved views, dashboards, preferences, record history and the audit log. The source of truth; back it up.
- **File storage** (`LIZARD_STORAGE_URL` and Settings → Storage): uploaded and lake files. Durable. See storage.md.
- **Cache** (`LIZARD_CACHE_URL`): disposable. Every value can be recomputed.

## Metadata

| Value                                    | Store                                                                   |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| unset                                    | SQLite at `./data/lizard.sqlite` (in Docker: `/app/data/lizard.sqlite`) |
| `sqlite://data/lizard.sqlite`            | SQLite, relative to the working directory                               |
| `sqlite:///var/lib/lizard/lizard.sqlite` | SQLite, absolute path                                                   |
| `postgres://user:pass@host:5432/lizard`  | Postgres (`postgresql://` also works; `?sslmode=` is honoured)          |
| `postgres://…/app?schema=lizard`         | Postgres, tables in schema `lizard` instead of `public`                 |

- **SQLite** suits one process. **Postgres** is required for several instances.
- The Postgres database must exist and its user must be able to create tables. Tables are created and migrated at startup; replicas starting together are safe because the migrator holds an advisory lock.
- With `?schema=`, Lizard creates the schema if missing (the user then needs `CREATE` on the database) and pins `search_path` to it through the `options` startup parameter. A pooler such as PgBouncer must forward `options`.
- `LIZARD_METADATA_POOL_MAX_SIZE` caps connections per instance (default `10`).
- `LIZARD_METADATA_CACHE_TTL_SECONDS` (default `3600`) bounds how long an instance can serve stale metadata if a change notification is missed.
- There is no built-in copy between SQLite and Postgres. Pick one before the data matters.

## Cache

| Value                                | Backend                                           |
| ------------------------------------ | ------------------------------------------------- |
| unset                                | SQLite in the OS temp directory                   |
| `sqlite://./data/cache.sqlite`       | SQLite, relative path (`file://` is not accepted) |
| `redis://[:password@]host:6379[/db]` | Redis                                             |
| `rediss://…`                         | Redis over TLS                                    |

With Redis, every instance shares live updates, schema refreshes, export downloads, query and catalog caches, and per-connection query limits. Without Redis, editing or deleting a connection only takes effect on other instances after they restart.

Dashboard panel results are cached for the panel's `cacheSeconds`, then served stale for up to `LIZARD_QUERY_STALE_SECONDS` (default `86400`, `0` disables) while a background query refreshes them.

## Several instances

Every instance needs the same:

1. `LIZARD_ENCRYPTION_KEY`
2. Postgres `LIZARD_METADATA_URL`
3. Redis `LIZARD_CACHE_URL`
4. Object storage for uploads and lakes (S3, GCS or Azure), not a local folder
