import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Databases",
  description:
    "Connect PostgreSQL, MySQL and MongoDB side by side, and query Delta Lake tables, uploaded files and files in S3, GCS, Azure or a local folder like tables."
};

export default function DatabasesPage() {
  return (
    <Prose>
      <h1>Databases and files</h1>
      <p>
        Add connections in Settings → Connections and mix engines freely. Single-connection reads and writes run natively on that database.
        Anything that spans connections, or touches MongoDB through SQL, runs through the{" "}
        <Link href="/docs/installation/duckdb">DuckDB engine</Link>.
      </p>

      <table>
        <thead>
          <tr>
            <th>Source</th>
            <th>Browse and edit</th>
            <th>AI and SQL</th>
            <th>Cross-database joins</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>PostgreSQL</td>
            <td>Yes</td>
            <td>Native</td>
            <td>Native across schemas, DuckDB across databases</td>
          </tr>
          <tr>
            <td>MySQL</td>
            <td>Yes</td>
            <td>Native</td>
            <td>Through DuckDB</td>
          </tr>
          <tr>
            <td>MongoDB</td>
            <td>Yes</td>
            <td>Native shell queries, or SQL through DuckDB</td>
            <td>Through DuckDB</td>
          </tr>
          <tr>
            <td>Delta Lake and Apache Iceberg</td>
            <td>Read-only</td>
            <td>Through DuckDB</td>
            <td>Through DuckDB</td>
          </tr>
          <tr>
            <td>Files in storage (Parquet, CSV, Excel, SQLite, DuckDB…)</td>
            <td>Read-only</td>
            <td>Through DuckDB</td>
            <td>Through DuckDB</td>
          </tr>
          <tr>
            <td>Uploaded files</td>
            <td>Read-only</td>
            <td>Through DuckDB</td>
            <td>Through DuckDB</td>
          </tr>
        </tbody>
      </table>

      <h2>Connection names</h2>
      <p>
        A connection’s name is its alias in cross-database SQL, as in <code>users_service.public.customers</code>, so it must be a lowercase
        identifier. Lizard matches names exactly, case included. Pick names that match your services.
      </p>

      <h2>Credentials</h2>
      <p>
        A connection has read credentials and, optionally, write credentials. Both can be the same database user. Leave the write
        credentials out and the connection is read-only. AI, chart and browse queries always run with the read credentials, so pointing them
        at a read-only user is a simple way to tighten things later.
      </p>

      <h2>PostgreSQL</h2>
      <p>
        Every schema in the database is introspected: tables, columns, types, primary and foreign keys, enums, defaults and comments. Real
        foreign keys become readable labels and pickers automatically. Schemas and tables the read user has no access to are hidden, so
        nothing appears in the sidebar only to fail when opened.
      </p>

      <h2>MySQL</h2>
      <p>
        A MySQL connection is one database. A server hosting several databases registers as several connections, and joins between them go
        through federation.
      </p>

      <h2>MongoDB</h2>
      <p>
        MongoDB has no schema to read, so Lizard infers one by sampling documents. Collections get the same grid, filters and
        single-document editing as tables. On a single connection, the query console, the AI and dashboards use MongoDB’s own shell syntax,
        such as <code>{"db.orders.aggregate([...])"}</code>. SQL over MongoDB, and joins with other connections, run through DuckDB.
      </p>

      <h2>Delta Lake and files in storage</h2>
      <p>
        Register a bucket, container or folder once as a <Link href="/docs/integrations/storage">storage</Link>, then connect to files in it
        without uploading them. <code>delta://lake/sales</code> reads Delta Lake tables, optionally with parent folders as schemas.{" "}
        <code>duckdb://files/orders.xlsx</code> reads anything DuckDB understands: Parquet, CSV and JSON, including <code>*</code> patterns
        and compressed files, Excel, Avro, SQLite and DuckDB databases, and spatial formats.
      </p>

      <h2>Uploaded files</h2>
      <p>
        Upload a file and query it like a read-only table, including joins against live databases. Supported formats are CSV, TSV, JSON,
        NDJSON, Parquet, XLSX (each sheet becomes a table) and Avro. Uploads need <code>LIZARD_STORAGE_URL</code>; see{" "}
        <Link href="/docs/integrations/file-storage">File uploads</Link> for setup and details.
      </p>

      <h2>Virtual relationships</h2>
      <p>
        Service databases have no foreign keys between them. Declare one in a table’s Customize panel, for example{" "}
        <code>orders.customer_id → users_service.public.customers.id</code>. Relationships work across services{" "}
        <strong>and across engines</strong>: Postgres to Postgres, MySQL to Postgres, or MongoDB to Postgres.
      </p>
      <ul>
        <li>Match on several columns at once for composite keys.</li>
        <li>
          Pin a column to a fixed value for polymorphic tables, such as <code>subject_type = 'customer'</code>.
        </li>
        <li>Linked columns render as readable labels and searchable pickers in the grid.</li>
        <li>It is the only way the AI is allowed to join across connections; it never guesses a cross-database join.</li>
        <li>It is stored in Lizard’s metadata, never in your databases.</li>
      </ul>
    </Prose>
  );
}
