# Other settings

## Optional features

`LIZARD_FEATURES` is a comma-separated list with no spaces: `import`, `export`, `backup`, or `none`. Default `import,export`. An unknown name stops startup.

- `backup` lets admins download and restore the whole metadata database, password hashes and encrypted credentials included. Off by default. Restoring needs the same `LIZARD_ENCRYPTION_KEY`.
- Leaving out `import` or `export` turns that feature off; `none` turns all of them off.

```text
LIZARD_FEATURES=import,export,backup
```

## Sign-in and sessions

| Setting                                        | Default                      | Meaning                                                           |
| ---------------------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| `LIZARD_COOKIE_SECURE`                         | off                          | `true` marks the session cookie HTTPS-only. Set it in production. |
| `LIZARD_PUBLIC_URL`                            | from proxy headers           | Public URL, used for SSO redirects                                |
| `LIZARD_ADMIN_PASSWORD` / `LIZARD_ADMIN_EMAIL` | unset / `admin@lizard.local` | Creates or resets this admin on every start                       |
| `LIZARD_PASSWORD_SESSION_TTL_DAYS`             | `30`                         | Password session length                                           |
| `LIZARD_SSO_SESSION_TTL_DAYS`                  | `1`                          | SSO session length                                                |

## Record history

Every create, update and delete is kept as a revision. `LIZARD_HISTORY_MAX_REVISIONS` (default `10`) sets how many per row.

## Logging

| Setting                       | Default               | Meaning                                                      |
| ----------------------------- | --------------------- | ------------------------------------------------------------ |
| `LIZARD_LOG_LEVEL`            | `info`                | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent` |
| `LIZARD_LOG_QUERIES`          | off                   | Log every SQL statement (needs `debug`)                      |
| `LIZARD_LOG_QUERY_PARAMS`     | off                   | Include bound values in those logs (row data)                |
| `LIZARD_LOG_AI_CALLS`         | off                   | Log full LLM input and output (needs `debug`)                |
| `LIZARD_SLOW_QUERY_THRESHOLD` | `500`                 | Warn on queries slower than this, in ms                      |
| `LIZARD_LOG_PRETTY`           | on outside production | Human-readable logs instead of JSON lines                    |

## Audit log retention

The audit log grows with usage, so retention is tiered.

| Setting                             | Default   | Meaning                                         |
| ----------------------------------- | --------- | ----------------------------------------------- |
| `LIZARD_AUDIT_READ_RETENTION_DAYS`  | `30`      | Successful queries; `0` keeps until the row cap |
| `LIZARD_AUDIT_WRITE_RETENTION_DAYS` | `365`     | Writes and errors; `0` never prunes by age      |
| `LIZARD_AUDIT_MAX_ROWS`             | `1000000` | Hard cap on rows; `0` = no cap                  |
| `LIZARD_AUDIT_PRUNE_EVERY_N_WRITES` | `500`     | How often pruning runs; `0` disables            |

The log stores full SQL text, which can contain literal values, so retention is also a data-protection control.

## Page loading

| Setting                         | Default   | Meaning                                                  |
| ------------------------------- | --------- | -------------------------------------------------------- |
| `LIZARD_SCHEMA_META_STALE_TIME` | `3600000` | How long the browser keeps a connection's schema         |
| `LIZARD_TABLE_SSR_TIMEOUT`      | `1500`    | How long the table page waits server-side for its schema |
| `LIZARD_TABLE_SSR_MAX_COLUMNS`  | `5000`    | Skip server-side schema loading above this many columns  |
| `LIZARD_DATABASE_SIZE_TIMEOUT`  | `5000`    | How long the browse page waits for a database's size     |

More tuning settings exist. Check the Configuration section of the Lizard README for the exact name before using one that isn't listed here; never guess a setting name.
