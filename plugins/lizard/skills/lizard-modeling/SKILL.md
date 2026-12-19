---
name: lizard-modeling
description: Plan how Lizard Console understands a database fleet: virtual relationships between microservice databases and across engines (Postgres, MySQL, MongoDB, Delta Lake), composite or polymorphic joins, keys for lake and file tables, and table and column settings. Use when Lizard can't join or link two tables.
---

# Lizard modeling

Modeling adds what schemas don't say, stored in Lizard's metadata, never in the databases. There's no API, so output a **plan**: exact entries the user makes in the app, grouped by table and screen. Use the user's Lizard connection names (Settings → Connections), not database names; if you only know the database name, assume Lizard's default (lowercase, other characters → `_`) and say so. Flag anything you inferred.

## Why it matters

Lizard's AI never guesses a join across connections: a virtual relationship is the only way. Within one connection it uses real foreign keys, or naming guesses if that connection's **Guess relations** switch is on. Relationships also turn ids into readable labels and pickers.

If an LLM is configured, start with the **connection doctor** on each connection: it proposes undeclared joins and readable labels within that connection. Plan the rest, especially joins between connections.

## Relationships

Made on the table holding the reference: Schema → Relationships → Edit, **Simple** for the same schema, **Advanced (cross-service)** for another connection.

- **Join on**: one or more column pairs (several pairs = composite key, e.g. `(tenant_id, customer_id)` → `(tenant_id, id)`).
- **Constant filters**: fixed values on the source or target side, for polymorphic tables (one relationship per target, e.g. `subject_type = ticket`).
- **Label** for the UI, and an optional **join hint** shown to the AI.

Check both columns hold the same values and type (string vs number ids, ObjectId vs UUID), and that the target is unique.

## Keys

Delta Lake, Iceberg and file tables have no primary keys. Set one under Schema → Settings → Edit or **Use as key** on a column; Lizard checks it's unique and non-empty. Without it, rows can't be opened or linked to.

## Table settings (Schema → Settings → Edit)

Label, note (what one row means; the connection doctor reads and suggests notes), display column (shown when other tables link here), sidebar visibility, ⌘K search, default sort, tags, key.

## Column settings

Label, widget (on Excel sheets a number or date widget also converts the type), hidden, hidden in grid, show on card, readonly, redacted (display masking only, not a permission).

## Plan format

```text
users_service.public.customers → Schema → Settings → Edit
  Display column: name
  Note: One row per paying customer.

orders_service.public.orders → Schema → Relationships → Edit → Advanced (cross-service)
  Join on: customer_id → users_service.public.customers.id
  Label: Customer
```
