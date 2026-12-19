# Connecting databases

Connections are added in the UI (Settings → Connections), not in environment variables. Postgres, MySQL and MongoDB can be mixed freely.

## Connection names

A connection's name is its alias in cross-database SQL, as in `users_service.public.customers`, so it must be a lowercase identifier. Use the service name.

## Credentials

A connection has read credentials and, optionally, separate write credentials. Without write credentials the connection is read-only. AI, chart, query-console and browse queries always run with the read credentials; only record edits use the write credentials.

### Postgres

Run as a superuser on each service database. Repeat the `USAGE` grant for each schema.

```sql
CREATE ROLE lizard_read LOGIN PASSWORD '…';
CREATE ROLE lizard_write LOGIN PASSWORD '…';

GRANT USAGE ON SCHEMA public TO lizard_read, lizard_write;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO lizard_read;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO lizard_write;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO lizard_write;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO lizard_read;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO lizard_write;
```

On Postgres and MySQL, guarded queries also run in read-only transactions, so one user for both is a weaker but workable setup. MongoDB has no such safety net; see below.

### MySQL

Same shape: a read-only user, and optionally a user with `SELECT, INSERT, UPDATE, DELETE` for writes. A MySQL connection is one database; a server with several databases is registered as several connections.

### MongoDB: separate users are required

MongoDB has no read-only session mode, so the read user's role is the only thing that stops a query from writing.

```js
db.createUser({ user: "lizard_read", pwd: "…", roles: [{ role: "read", db: "orders_service" }] });
db.createUser({ user: "lizard_write", pwd: "…", roles: [{ role: "readWrite", db: "orders_service" }] });
```

- `lizard_read` gets the built-in `read` role only, never `readWrite`, `dbOwner`, `root` or a custom role with write actions.
- `lizard_write` gets `readWrite` only if documents should be editable; otherwise tick **Read-only connection**.
- In the connection form, turn on separate read and write credentials. With a single username, one user serves both, and nothing on the database side stops a write.

SQL against MongoDB always runs through DuckDB, even for a single connection.

## Files and lakes

Uploaded files and storage connections (Delta Lake, Iceberg, DuckDB files) are also connections; see storage.md. They are always read-only.
