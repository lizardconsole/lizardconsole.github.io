# Keys, tables and columns

## Keys for tables without a primary key

Delta Lake, Iceberg and file tables have no primary keys, unique constraints or indexes. Without a key, rows can't be opened individually and relationships can't target the table.

Set one under the table's Schema → Settings → Edit, or choose **Use as key** from a column's menu. Lizard checks the chosen columns have no duplicates and no empty values before saving. The key lives in Lizard, never in the lake.

Pick the narrowest column set that is truly unique: a business id over a row number, and several columns only when one isn't enough.

## Table settings

Under Schema → Settings → Edit:

| Setting        | Use                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Label          | Display name for the table in the sidebar and headings                                                                                                                                                 |
| Note           | What one row means and how the table joins, for example "One row per completed checkout, joins to orders". Shown to anyone customizing the table; the connection doctor reads notes and suggests them. |
| Display column | What other tables show when they link here: a name or title, not an id                                                                                                                                 |
| Sidebar        | Whether the table is listed in the sidebar                                                                                                                                                             |
| Search         | Whether ⌘K search includes the table (on by default)                                                                                                                                                   |
| Default sort   | The grid's starting order; unset falls back to the last date or timestamp column, newest first                                                                                                         |
| Tags           | Free labels such as `pii` or `hot-path`, for finding and grouping tables                                                                                                                               |
| Key            | For tables without a primary key, as above                                                                                                                                                             |

Write notes in the user's business language. They matter most on tables whose names don't say what they hold.

## Column settings

| Setting        | Effect                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Label          | Display name in the grid, forms and record view                                                                                                                |
| Widget         | How the value is shown and edited, such as date, number, select or reference. On Excel files, setting a number or date widget also converts the column's type. |
| Hidden         | Hidden everywhere: grid, kanban and gallery cards, record view and edit form                                                                                   |
| Hidden in grid | Off the grid but still on the record page                                                                                                                      |
| Show on card   | Shown on kanban and gallery cards                                                                                                                              |
| Readonly       | Visible but not editable                                                                                                                                       |
| Redacted       | Values are masked                                                                                                                                              |

Suggestions:

- Hide internal columns (soft-delete flags, sync timestamps, raw JSON blobs) from the grid rather than everywhere, so they stay inspectable.
- Mark identifiers, `created_at` and computed columns readonly.
- Redact secrets and sensitive personal data. Redaction controls the console's display; it doesn't change database permissions, so pair it with least-privilege database users.
- Label columns whose names are abbreviations (`amt_c` → "Amount (cents)").
