# Variables and date ranges

Variables are filters at the top of a dashboard. Their values live in the URL, so a link reopens the same view. Panel SQL refers to them as `${name}`.

## How a value lands in SQL

Lizard escapes the value and pastes it in. It does **not** add quotes for you, except inside multi-select lists.

| Variable type                    | Write in SQL                                             | Example                                                          |
| -------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| `text`, `select`, `autocomplete` | Inside single quotes                                     | `status = '${status}'`                                           |
| `number`                         | Bare                                                     | `LIMIT ${top}`                                                   |
| `multiselect`                    | Inside `IN (…)`; items arrive quoted and comma-separated | `region IN (${regions})`                                         |
| `daterange`                      | `.from` and `.to`, inside quotes                         | `created_at >= '${period.from}' AND created_at < '${period.to}'` |

An empty variable becomes `NULL`. Wrap any filter on a variable that can be empty in an optional block, which is dropped when its variable is empty:

```sql
SELECT status, count(*) AS tickets
FROM tickets
WHERE true
  [[ AND region IN (${regions}) ]]
  [[ AND assignee = '${assignee}' ]]
GROUP BY 1
```

Variable names start with a letter and use letters, digits and `_`. `datetime` and `q` are reserved.

## The built-in date range

Set `"showDatetime": true` on the dashboard and use `${datetime.from}` and `${datetime.to}` in panels:

```sql
WHERE created_at >= '${datetime.from}' AND created_at <= '${datetime.to}'
```

A date with no time covers the whole day, in the viewer's timezone. Write the comparison against the raw column (not `DATE(created_at)`) so indexes still apply.

`datetimeDefault` sets the range the dashboard opens on, as `{ "from": …, "to": … }`. Values are absolute ISO dates (`"2026-01-01"`) or relative expressions:

| Expression                                                   | Meaning                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `now`                                                        | Now                                                                                  |
| `now-7d`, `now-12h`, `now-30m`, `now-2w`, `now-6M`, `now-1y` | Relative to now (`m` minutes, `h` hours, `d` days, `w` weeks, `M` months, `y` years) |
| `now/d`, `now/y`                                             | Start of today, start of this year                                                   |
| `now-1y/y`                                                   | Last year                                                                            |

Common ranges: last 30 days `{ "from": "now-30d", "to": "now" }`; today `{ "from": "now/d", "to": "now" }`; this year `{ "from": "now/y", "to": "now" }`.

## Defining variables

Every variable has `name`, `label` and `type`.

```json
{
  "name": "status",
  "label": "Status",
  "type": "select",
  "value": "",
  "allowEmpty": true,
  "source": {
    "kind": "static",
    "options": [
      { "label": "Open", "value": "open" },
      { "label": "Closed", "value": "closed" }
    ]
  }
}
```

```json
{
  "name": "regions",
  "label": "Regions",
  "type": "multiselect",
  "values": [],
  "source": {
    "kind": "query",
    "target": "single",
    "connections": ["users_service"],
    "dialect": "postgres",
    "sql": "SELECT DISTINCT region FROM customers ORDER BY 1"
  }
}
```

```json
{ "name": "top", "label": "Top N", "type": "number", "value": "10" }
```

```json
{ "name": "search", "label": "Search", "type": "text", "value": "" }
```

```json
{ "name": "period", "label": "Period", "type": "daterange", "from": "now-90d", "to": "now", "includeTime": false }
```

```json
{
  "name": "customer",
  "label": "Customer",
  "type": "autocomplete",
  "value": "",
  "target": "single",
  "connections": ["users_service"],
  "dialect": "postgres",
  "sql": "SELECT id, name FROM customers",
  "valueField": "id",
  "labelField": "name",
  "limit": 50
}
```

- `select` and `multiselect` take options from a `static` list or a `query` source. A query source returns one column, or set `valueField` and `labelField`.
- `allowEmpty: true` on a select allows "no filter"; pair it with an optional `[[ … ]]` block.
- Number values are written as strings (`"10"`).
- Prefer the built-in `datetime` range over a `daterange` variable unless a dashboard needs two different periods.
