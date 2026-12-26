---
name: lizard-dashboards
description: Build Lizard Console dashboards as import-ready JSON from Postgres, MySQL, MongoDB, Delta Lake or file connections, including cross-database joins, ${variables}, date ranges and [[ optional ]] SQL blocks. Use for any Lizard dashboard, panel or chart request, or a dashboard JSON that won't import.
---

# Lizard dashboards

Output one JSON document for **Dashboards → Import** (there is no API), plus the list of connection names it uses. Contract: [references/dashboard.schema.json](references/dashboard.schema.json). Full example: [references/example.md](references/example.md).

## Ask first

- **Lizard connection names**: the aliases in Settings → Connections, matched exactly on import; not database names or connection strings. If you only know the database name, assume Lizard's default (lowercase, other characters → `_`, max 40) and say so.
- **Real table and column names.** Never invent them, and never put credentials in the dashboard.

## Queries

| Panel reads                        | `target`    | `dialect`             |
| ---------------------------------- | ----------- | --------------------- |
| One Postgres or MySQL connection   | `single`    | `postgres` / `mysql`  |
| One file, Excel or lake connection | `single`    | `duckdb`              |
| One MongoDB connection             | `single`    | `mongo` (shell query) |
| Several connections                | `federated` | `duckdb`              |

- Federated SQL reading one connection can use bare names; with several, qualify every table: `conn.schema.table` (MySQL `conn.database.table`, MongoDB `conn.database.collection`).
- SQL is one read-only `SELECT`, no comments. Results are capped: aggregate in the query and alias computed columns, which views refer to.
- File and lake tables are read-only; Excel columns arrive as text unless a widget was set in Lizard.
- MongoDB: one read-only `mongosh`-style query on one collection; `countDocuments()`, not `.count()`; `$out`, `$merge`, `$where`, `$function`, `$accumulator` are rejected. Name output fields with `$project`.

```js
db.orders.aggregate([
  { $match: { created_at: { $gte: ${_from}, $lte: ${_to} } [[, status: { $in: [${statuses | quote}] } ]] } },
  { $group: { _id: "$status", orders: { $sum: 1 } } },
  { $project: { _id: 0, status: "$_id", orders: 1 } }
]);
```

## Variables (Liquid)

Queries are [Liquid](https://liquidjs.com) templates with `${ … }` output. **Always use a filter**: bare `${status}` is pasted raw and open to SQL injection.

| Need                                                 | Write                                 |
| ---------------------------------------------------- | ------------------------------------- |
| Value                                                | `${status \| quote}`                  |
| List (multiselect)                                   | `IN (${regions \| quote})`            |
| Number                                               | `${top \| int}`, `${price \| number}` |
| Column or table name                                 | `${metric \| ident}`                  |
| `LIKE` prefix search (no leading `%`, keeps indexes) | `${_q \| append: '%' \| quote}`       |
| Regex                                                | `${term \| noRegex \| quote}`         |
| Date string → timestamp                              | `${period_from \| timestamp}`         |

Filters work the same in MongoDB (JSON strings, field names).

Built-ins (all `_` names are reserved): `_from`, `_to` and `_now` are dates that render as timestamp literals, so never quote them; `_interval` is `minute` … `year` for the range (`date_trunc(${_interval | quote}, ts)`); `_q` is autocomplete text. `_from`, `_to` and `_interval` need `"showDatetime": true`; `datetimeDefault` takes `now`, `now-30d`, `now/d`, `now/y`, `now-1y/y` or ISO dates.

Empty variables are undefined: put each optional filter in `[[ … ]]`, which drops when empty. Liquid tags (`{% if %}`, `{% case %}`) work. Avoid Liquid words (`empty`, `blank`, `nil`) as names.

## Filters

Add a filter for every **indexed column** and **enum or status column** the panels query, wired into each panel through `[[ … ]]`:

- Enums and short lists: `select` or `multiselect`, with `static` options or `SELECT DISTINCT`.
- Long lists (customers, products, ids): always `autocomplete`, never a full select. Its `sql` filters on `${_q | append: '%' | quote}` and returns `valueField` and `labelField`, up to `limit` (max 200). Panels use `[[ AND customer_id = ${customer | quote} ]]`.

## Panels and views

A panel has `title`, `connections`, `x`, `y`, `w`, `h` and `spec: { query: { target, dialect, sql }, view }`, plus optional `linkTo` (`keyField` result column → `keyColumn` target column) and `cacheSeconds` (0–3600). Top-level `rows` are headers `{ title, y }`; panels below a header belong to it.

- `chart`, by `chartType`:
  - `line`, `area`, `area-stacked`, `bar`, `bar-stacked`, `bar-horizontal`, `scatter`: `xField`, `yFields`, optional `seriesField`.
  - `combo`: first `yFields` entry bars, the rest lines.
  - `pie`, `donut`, `funnel`, `heatmap`: `xField` and one `yFields`.
  - `treemap`: `xField`, one `yFields`, optional `seriesField` parent.
  - `sankey`: `xField` source, `seriesField` target, optional one `yFields`.
  - `gauge`, `stat`: one `yFields`, optional `thresholds { warn, crit, highIsBad }`.
- `table`, `kanban` (`groupBy`), `gallery` (`fields`), `record` (one row), `document` (JSON).
- `pivot`: `rowField`, optional `columnField` and `valueField`, `aggregate` (`sum`, `count`, `avg`, `min`, `max`).
- `flow`: `sourceField` → `targetField`, optional `labelField`, `direction` `LR` or `TB`.
- `html`: renders `field`.

Grid: 12 columns, integers, `x + w ≤ 12`, `h ≤ 200`. Typical: stat 4×4, chart 6×8, table 12×10.
