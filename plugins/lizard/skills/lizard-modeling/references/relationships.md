# Virtual relationships

A virtual relationship declares a foreign key the database doesn't have. It is made on the **source** table (the one holding the reference) under Schema → Relationships → Edit.

- **Simple (same schema)**: target table in the same connection and schema.
- **Advanced (cross-service)**: pick the target connection and schema too. Use this for every link between databases.

Relationships work across engines: Postgres to Postgres, MySQL to Postgres, MongoDB to Postgres, and Delta Lake or file tables to any of them.

## Fields

| Field            | Meaning                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Join on          | One or more column pairs: this table's column → the target table's column. Several pairs make a composite key. |
| Constant filters | Optional fixed values that must also match, on the source or the target side. For polymorphic tables.          |
| Label            | How the link reads in the UI, like "Owner" or "Customer".                                                      |
| Join hint        | Free text for joins the pairs can't fully describe. It is shown to the AI.                                     |

## Patterns

**Service to service.** `orders_service.public.orders.customer_id` → `users_service.public.customers.id`. Make one per reference column; don't link through a column that only looks similar.

**Composite key.** Join on `(tenant_id, customer_id)` → `(tenant_id, id)` when ids are only unique within a tenant.

**Polymorphic reference.** A `comments` table with `subject_type` and `subject_id`: declare one relationship per target, each with a constant filter, for example join on `subject_id` → `tickets.id` with constant `subject_type = ticket`, and another with `subject_type = order`.

**MongoDB.** Reference fields on documents link like columns, for example `page_views.customer_id` → `users_service.public.customers.id`. Check that both sides hold the same type and format (number vs string ids, ObjectId vs UUID); if they differ, note it in the join hint.

**Lake tables.** Give the Delta or Iceberg table a key first (see keys-and-columns.md), then link it like any other table.

## Checks before proposing one

- Both columns hold the same values: same type, same id space. An `id` in two services usually means two different things.
- The target column is unique: a primary key, a declared key, or a column the user confirms is unique.
- Direction: the source holds many rows per target row (orders → customers, not the reverse).
- Name every relationship from the user's own vocabulary in its label.

## When the AI still won't join

- The tables are in different connections and no virtual relationship connects them.
- Within one connection with no foreign keys: either declare the relationship or turn on **Guess relations** for that connection. Guessing never applies across connections.
