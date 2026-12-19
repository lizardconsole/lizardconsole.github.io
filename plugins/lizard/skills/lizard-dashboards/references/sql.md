# Panel SQL

## Single connection or federated

| The panel reads                      | `target`    | `dialect`  | Table names                                                       |
| ------------------------------------ | ----------- | ---------- | ----------------------------------------------------------------- |
| One Postgres connection              | `single`    | `postgres` | As in that database: `orders`, `crm.leads`                        |
| One MySQL connection                 | `single`    | `mysql`    | As in that database                                               |
| One file or lake connection          | `single`    | `duckdb`   | Table names the connection shows, like `orders` or `sales.orders` |
| A MongoDB connection                 | `federated` | `duckdb`   | `connection.database.collection`                                  |
| Two or more connections, any engines | `federated` | `duckdb`   | Fully qualified, below                                            |

**MongoDB has no SQL of its own.** Even a panel that reads one MongoDB connection must be `federated` with DuckDB SQL.

### Fully qualified names in federated SQL

| Engine                     | Name                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| Postgres                   | `connection.schema.table`, for example `users_service.public.customers`                  |
| MySQL                      | `connection.database.table`, for example `support_service.support_service.tickets`       |
| MongoDB                    | `connection.database.collection`, for example `events_service.events_service.page_views` |
| Delta Lake, Iceberg, files | `connection.schema.table`, for example `lake.sales.orders` or `lake.main.customers`      |

List every connection the SQL touches in `query.connections`.

```sql
SELECT c.country, sum(o.total_cents) AS revenue_cents
FROM orders_service.public.orders o
JOIN users_service.public.customers c ON c.id = o.customer_id
GROUP BY 1
ORDER BY revenue_cents DESC
```

Federated SQL is DuckDB SQL: use DuckDB functions (`date_trunc('day', ts)`, `strftime`), not Postgres- or MySQL-only syntax.

## Rules every panel follows

- **Read-only.** A single `SELECT` (or `WITH … SELECT`). No DML or DDL, no multiple statements, no comments. Lizard's guard rejects anything else.
- **Results are capped**, so aggregate in SQL rather than returning raw rows to chart. Detail tables should `ORDER BY` and `LIMIT`.
- **Alias every computed column** (`count(*) AS orders`); views refer to these names.
- **Charts need an x column and numeric y columns.** Time series: one row per period, ordered by the period. Pie and donut: one row per slice, ideally 8 or fewer.
- **Stat tiles return one row** with the value column.
- **Joins across connections** should follow a declared virtual relationship (customer ids, order ids). Use the join the user describes; don't guess one from matching column names.

## Dialect notes

- Postgres: `date_trunc('day', created_at)::date`, `now() - interval '30 days'`, `ILIKE`.
- MySQL: `DATE(created_at)`, `NOW() - INTERVAL 30 DAY`, backticks for odd identifiers.
- DuckDB: `date_trunc('day', created_at)`, `current_timestamp - INTERVAL 30 DAY`, `ILIKE`, `strftime(ts, '%Y-%m')`.
