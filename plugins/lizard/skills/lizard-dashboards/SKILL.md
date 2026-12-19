---
name: lizard-dashboards
description: Write dashboards for Lizard Console as import-ready JSON. Use when someone wants a Lizard dashboard, panel, chart, stat tile, kanban or table view built from their Postgres, MySQL, MongoDB, Delta Lake or file connections; when writing panel SQL with Lizard variables (${name}, ${datetime.from}, [[ optional ]] blocks); when joining data across databases in a dashboard; or when fixing a dashboard JSON that Lizard refuses to import.
---

# Lizard dashboards

Lizard imports a dashboard from one JSON document: in the app, open Dashboards → Import and paste it or drop a `.json` file. You can't create dashboards through an API, so your output is that JSON plus a short note of which connections it needs. Exported dashboards use the same format, so you can also edit an exported file.

## Before writing anything, establish

1. **Connection names** (lowercase identifiers like `orders_service`) and each one's engine: Postgres, MySQL, MongoDB, or a DuckDB-backed file/lake connection. Ask if you don't know them.
2. **Real table and column names.** Never invent them. Ask for the schema, a DDL dump or a sample export if you don't have it.
3. **What each panel should answer**, so you can pick the right view.

## Workflow

1. Draft the panels: a question, a SQL query and a view for each.
2. Decide each panel's target: one connection (`single`, in that engine's dialect) or several (`federated`, DuckDB SQL). See [references/sql.md](references/sql.md).
3. Add variables only for filters a viewer will actually change. See [references/variables.md](references/variables.md).
4. Lay panels out on the 12-column grid.
5. Assemble the document exactly as in [references/format.md](references/format.md).
6. Validate it against [references/dashboard.schema.json](references/dashboard.schema.json), generated from the schemas Lizard's import uses, if you can run a JSON Schema validator. Then go through the checklist below, which covers rules a JSON Schema can't express.

A complete, importable example is in [references/example.md](references/example.md).

## Layout defaults

The grid is 12 columns wide; `x + w` must not exceed 12, and `h` is at most 200.

| Panel                  | Size                                                 |
| ---------------------- | ---------------------------------------------------- |
| Stat tile              | `w: 3`–`4`, `h: 4`                                   |
| Chart                  | `w: 6`, `h: 8` (two side by side) or `w: 12`, `h: 8` |
| Table, kanban, gallery | `w: 12`, `h: 10`–`12`                                |

Put stats in the top row, trends next, detail tables last. Increase `y` by the tallest panel in the row above.

## Checklist before handing over

- Every panel's `query.connections` lists every connection its SQL reads, by name. A `single` panel names exactly one.
- `federated` panels use `dialect: "duckdb"` and fully qualified tables (`connection.schema.table`).
- MongoDB is only queried from `federated` panels.
- Chart `yFields` and `xField` match column aliases in the SQL exactly; a `stat` returns one row.
- Text and date values in SQL are wrapped in single quotes (`'${status}'`); multi-select lists go inside `IN (…)`; numbers are bare.
- Filters on optional variables sit inside `[[ … ]]`.
- No variable is named `datetime` or `q` (reserved).
- No panel extends past column 12.
- `cacheSeconds`, if set, is between 0 and 3600.
