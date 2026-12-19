# Dashboard JSON format

The document Lizard imports, and the same shape it exports. Field names and enum values are exact. The machine-readable contract is [dashboard.schema.json](dashboard.schema.json), a JSON Schema generated from Lizard's own import schemas; this page explains it.

```json
{
  "version": 1,
  "name": "Sales overview",
  "refreshSeconds": null,
  "showDatetime": true,
  "datetimeDefault": { "from": "now-30d", "to": "now" },
  "tags": ["sales"],
  "variables": [],
  "rows": [],
  "panels": []
}
```

| Field             | Required | Meaning                                                                                      |
| ----------------- | -------- | -------------------------------------------------------------------------------------------- |
| `version`         | no       | `1`; written by export, ignored on import                                                    |
| `name`            | yes      | Dashboard title                                                                              |
| `refreshSeconds`  | no       | Auto-refresh interval, or `null` for off                                                     |
| `showDatetime`    | no       | Show the built-in date range picker; panels then use `${datetime.from}` and `${datetime.to}` |
| `datetimeDefault` | no       | The range the dashboard opens on (see variables.md for the syntax)                           |
| `tags`            | no       | Library tags                                                                                 |
| `shared`, `teams` | no       | Audience; leave out to let the importer choose in the app                                    |
| `variables`       | yes      | Array, may be empty; see variables.md                                                        |
| `rows`            | no       | Collapsible row headers                                                                      |
| `panels`          | yes      | Array of panels                                                                              |

## Panel

```json
{
  "x": 0,
  "y": 0,
  "w": 6,
  "h": 8,
  "row": 0,
  "spec": {
    "title": "Revenue by day",
    "query": {
      "target": "single",
      "connections": ["orders_service"],
      "sql": "SELECT date_trunc('day', created_at)::date AS day, sum(total) AS revenue FROM orders GROUP BY 1 ORDER BY 1",
      "dialect": "postgres"
    },
    "view": { "kind": "chart", "chartType": "line", "xField": "day", "yFields": ["revenue"] },
    "cacheSeconds": 300
  }
}
```

- `x` 0–11, `w` 1–12, `x + w ≤ 12`; `y` from 0; `h` 1–200. All integers.
- `row` (optional) is the index into `rows` that this panel belongs to.

### `query`

| Field         | Values                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| `target`      | `single` (one connection, its own SQL dialect) or `federated` (DuckDB across connections)                    |
| `connections` | At least one connection name; every connection the SQL reads                                                 |
| `sql`         | The query                                                                                                    |
| `dialect`     | `postgres`, `mysql` or `duckdb`. Use `duckdb` for every `federated` panel and for file and lake connections. |

### `view`

Pick by `kind`:

**Chart**

```json
{ "kind": "chart", "chartType": "bar", "xField": "country", "yFields": ["revenue"], "seriesField": "channel" }
```

`chartType` is one of: `line`, `area`, `area-stacked`, `bar`, `bar-stacked`, `bar-horizontal`, `scatter`, `pie`, `donut`, `heatmap`, `gauge`, `stat`.

- `xField` is required for every type except `gauge` and `stat`.
- `pie`, `donut`, `heatmap`, `gauge` and `stat` use a single value field: `yFields` has one entry.
- `seriesField` (optional) splits a line, area or bar chart into series by a column.
- Optional `thresholds` colour a `stat` or `gauge`: `{ "warn": 80, "crit": 95, "highIsBad": true }`.

A stat tile:

```json
{ "kind": "chart", "chartType": "stat", "yFields": ["orders"] }
```

**Table**: `{ "kind": "table" }`, optionally with `"columns": ["id", "name"]` to choose and order columns.

**Kanban**: `{ "kind": "kanban", "groupBy": "status", "titleField": "subject", "keyField": "id" }`. `groupBy` should be a column with a few distinct values.

**Gallery**: `{ "kind": "gallery", "titleField": "name", "imageField": "avatar_url", "fields": ["email", "country"] }`.

**Record**: `{ "kind": "record", "titleField": "name", "subtitleField": "email", "imageField": "avatar_url" }`, for a query that returns one row.

### Optional `linkTo`

Makes a chart or table clickable through to a record:

```json
{ "connection": "users_service", "schema": "public", "table": "customers", "keyField": "customer_id", "keyColumn": "id" }
```

`keyField` is the column in the panel's result; `keyColumn` is the matching column in the target table.

## Rows

```json
{ "title": "Details", "y": 16, "collapsed": false }
```

Each row is a header across the grid at height `y`. Panels set `row` to the header's index.
