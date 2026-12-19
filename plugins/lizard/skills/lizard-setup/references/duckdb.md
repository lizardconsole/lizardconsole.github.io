# DuckDB engine

Lizard runs everything that spans connections on DuckDB 2.0.0: cross-database and cross-engine queries, SQL over MongoDB, and file and lake connections. Each database is attached read-only with its read credentials; nothing is installed on the user's databases. `LIZARD_DUCKDB_URL` picks where that work runs.

| Value                                                     | Mode                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| `memory://` (default)                                     | Embedded, in-memory, a private locked-down DuckDB per query |
| `file:///var/lib/lizard/duckdb` or `file://./data/duckdb` | Embedded; large queries spill to this directory             |
| `http://:<token>@localhost:9494`                          | DuckDB server over HTTP                                     |
| `https://:<token>@duck.internal:9494`                     | DuckDB server over HTTPS                                    |

## Choosing

- **In-memory**: most installs. Strongest isolation; very large joins must fit in RAM.
- **Disk-spilling**: large joins without another service. In Docker use `file:///app/data/duckdb`.
- **Server**: heavy federation on its own machine, or many replicas sharing one engine.

## DuckDB server

Requires DuckDB 2.0.0 or later (Quack protocol). Start it with `duckdb -serve`, which prints its address and token, or:

```sql
CALL quack_serve('quack:localhost:9494', token = '…');
```

- The token goes in the password slot; the username is ignored. Percent-encode `@ : / ? # %` in it.
- Startup refuses a URL with no port, a missing or short token, a path, or query parameters. The token is never logged.
- The server connects to the databases itself, so it must reach them; `localhost` means the server's machine.
- Connections stay attached between queries; run it on a trusted host, bound to localhost or behind TLS, and don't share its token.
- Queries are checked before they run: anything naming a connection outside its scope, or calling file, environment or remote-access functions, is rejected.
- Cancelling stops Lizard waiting, not the server; a running statement finishes there.
- Queries that include file connections always run inside the Lizard process.

To check it from the server console after a federated query:

```sql
SELECT database_name, type, readonly FROM duckdb_databases() ORDER BY 1;
```

Don't select `path` in a shared session; it can include connection strings.
