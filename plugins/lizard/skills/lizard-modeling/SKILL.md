---
name: lizard-modeling
description: Plan how Lizard Console understands a database fleet, so browsing, AI queries and cross-database joins work. Use when someone needs virtual relationships (foreign keys between microservice databases, across Postgres, MySQL, MongoDB and Delta Lake), composite or polymorphic joins, keys for Delta Lake or file tables, column settings (labels, hidden, readonly, redacted columns), table notes, or wants to know why Lizard's AI won't join two tables.
---

# Lizard modeling

Lizard derives its UI from each database's schema. Modeling adds what the schema can't say: links between services, keys for tables that have none, and labels or descriptions that make the console and its AI read the data correctly. All of it is stored in Lizard's own metadata, never in the user's databases.

Lizard has no API for this, so your output is a **modeling plan**: a list of exact entries for the user to make in the app, in the order to make them. Use the real connection, table and column names; ask for the schema if you don't have it.

## Why it matters

- **Lizard's AI never guesses a join across connections.** A virtual relationship is the only way it can join tables in different databases. Within one connection it uses real foreign keys, plus naming-based guesses only if the per-connection **Guess relations** switch is on.
- Linked columns render as readable labels and searchable pickers instead of raw ids, and records show related rows from other services.
- Delta Lake and file tables have no primary keys; without a key you can't open single rows or link to them.

## Start with the connection doctor

If the user has an LLM configured, recommend running the **connection doctor** on each connection first. It reads the schema, proposes undeclared joins within that connection and readable labels for cryptic table names, and applies the accepted ones as virtual relationships and labels. Then plan what it can't find, especially joins **between** connections.

## Plan in this order

1. **Keys** on tables that lack them, so relationships have something to point at. See [references/keys-and-columns.md](references/keys-and-columns.md).
2. **Virtual relationships** between services, then within a service where foreign keys are missing. See [references/relationships.md](references/relationships.md).
3. **Table settings**: a note on what one row means and how it joins, tags, and the display column used when other tables link to it.
4. **Column settings**: labels, hidden, readonly and redacted columns. See [references/keys-and-columns.md](references/keys-and-columns.md).

## Output format

Group the plan by where the user makes the entry:

```text
Table users_service.public.customers → Schema → Settings → Edit
  Display column: name
  Note: One row per paying customer. Joins to orders on id.

Table orders_service.public.orders → Schema → Relationships → Edit → Advanced (cross-service)
  Join on: customer_id → users_service.public.customers.id
  Label: Customer
```

Flag anything you inferred rather than read from the schema, so the user can confirm it before entering it.
