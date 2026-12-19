---
name: lizard-dashboards
description: Build Lizard Console dashboards as import-ready JSON from Postgres, MySQL, MongoDB, Delta Lake or file connections, including cross-database joins, ${variables}, date ranges and [[ optional ]] SQL blocks. Use for any Lizard dashboard, panel or chart request, or a dashboard JSON that won't import.
---

# Lizard dashboards

Output one JSON document for the user to paste into Lizard's **Dashboards → Import**; there is no API. The contract is [references/dashboard.schema.json](references/dashboard.schema.json) and a complete dashboard is in [references/example.md](references/example.md). Hand it over with the list of connection names it uses.

## Ask first

- **Lizard connection names.** Panels name connections by the alias shown in Settings → Connections, not the database name or connection string, and import matches names exactly. If you only know the database name, assume Lizard's default (lowercase, other characters → `_`, max 40: `Orders-Service` → `orders_service`) and say so.
- **Real table and column names.** Never invent them. A connection string is only for inspecting the schema; never put credentials in the dashboard.

## Queries

- `target: "single"`: exactly one connection; `dialect` is its engine: `postgres`, `mysql`, or `duckdb` for file and lake connections.
- `target: "federated"`: `dialect: "duckdb"`, every connection listed, tables fully qualified: `conn.schema.table` (MySQL `conn.database.table`, MongoDB `conn.database.collection`).
- MongoDB works only in federated panels.
- One read-only `SELECT`, no comments. Results are capped, so aggregate in SQL and alias computed columns: views refer to the aliases.

## Variables

`${name}` is replaced by the escaped value **without quotes**:

| Type                                    | Write                             |
| --------------------------------------- | --------------------------------- |
| text, select, autocomplete, date bounds | `'${status}'`, `'${period.from}'` |
| multiselect (items arrive quoted)       | `IN (${regions})`                 |
| number                                  | `${top}`                          |

An empty variable becomes `NULL`, so put optional filters in `[[ AND region IN (${regions}) ]]`. The built-in range: set `"showDatetime": true` and use `'${datetime.from}'` / `'${datetime.to}'`; `datetimeDefault` is `{ "from", "to" }` with `now`, `now-30d`, `now/d`, `now/y`, `now-1y/y` or ISO dates. `datetime` and `q` are reserved names.

## Views and layout

- `chart` with `chartType` `line`, `area`, `area-stacked`, `bar`, `bar-stacked`, `bar-horizontal`, `scatter`, `pie`, `donut`, `heatmap`, `gauge` or `stat`. `xField` is required except for `gauge` and `stat`; `pie`, `donut`, `heatmap`, `gauge` and `stat` take one `yFields` entry.
- `table`, `kanban` (`groupBy`), `gallery`, and `record` for one-row results.
- `linkTo` opens a record: `keyField` is the result column, `keyColumn` the target table's column.
- 12-column grid: `x + w ≤ 12`, `h ≤ 200`. Typical sizes: stat 4×4, chart 6×8, table 12×10.
