import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Storage and Delta Lake",
  description:
    "Register S3, Google Cloud Storage, Azure Blob or a local folder once, then query Delta Lake tables, Parquet, CSV, Excel, SQLite and DuckDB files in place."
};

const deltaUrls = `delta://lake/                  every Delta table directly in the storage
delta://lake/sales             every Delta table directly in sales/
delta://lake/sales/orders      one table
delta://lake/?layout=recursive tables at any depth, folder names joined with _
delta://lake/?layout=hive      parent folders become schemas, at any depth`;

const duckdbUrls = `duckdb://files/orders.xlsx            every sheet becomes a table
duckdb://files/events/*.parquet       all matching files as one table
duckdb://files/exports/**/*.csv.gz    compressed files, any depth
duckdb://files/legacy.sqlite          every table in the database
duckdb://files/report.csv?header=2    column names are in row 2`;

const hiveLayout = `lake/
├── customers/_delta_log      → main.customers
├── products/_delta_log       → main.products
├── sales/
│   ├── orders/_delta_log     → sales.orders
│   └── refunds/_delta_log    → sales.refunds
├── archive.db/
│   └── refunds/_delta_log    → archive.refunds
└── customer/
    └── orders/
        ├── current/_delta_log → customer_orders.current
        └── history/_delta_log → customer_orders.history`;

const federatedJoin = `SELECT c.country, sum(o.total) AS revenue
FROM lake.sales.orders o
JOIN users_service.public.customers c ON c.id = o.customer_id
GROUP BY 1`;

export default function StoragePage() {
  return (
    <Prose>
      <h1>Storage</h1>
      <p>
        A <strong>storage</strong> is a place where files live, such as a bucket, a container or a folder, together with the credentials to
        read it. Register it once in Settings → Storage, and connections then read files from it <strong>in place</strong>: Delta Lake
        tables, Parquet and CSV exports, Excel workbooks, SQLite and DuckDB databases. Nothing is uploaded through the browser, so file size
        is limited only by what DuckDB can read.
      </p>
      <p>
        Storage connections behave like any other connection. You can browse, filter, chart, ask questions in plain English, and join them
        against your live databases. They are always read-only.
      </p>

      <h2>Adding a storage</h2>
      <p>
        Storages are managed by admins. Each one has a <strong>name</strong>, used in connection URLs (letters, digits, <code>-</code> and{" "}
        <code>_</code>), a provider, a location and credentials. Secrets are encrypted with <code>LIZARD_ENCRYPTION_KEY</code> and never
        sent back to the browser. <strong>Test connection</strong> looks for one file to confirm the location and credentials work.
      </p>
      <p>
        A cloud location can leave out the bucket or container (<code>s3://</code>, <code>gs://</code>, <code>az://</code>, or empty) to
        cover the whole account. Each connection then starts its path with the bucket or container, like{" "}
        <code>delta://lake/sales-container/orders</code>. A whole-account storage can’t be tested, since there’s no single place to look.
      </p>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Location</th>
            <th>Credentials</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>S3 or S3-compatible</td>
            <td>
              <code>s3://my-bucket/</code> or <code>s3://</code>
            </td>
            <td>Access key and secret, or none for a public bucket. Optional region, endpoint, URL style and SSL.</td>
          </tr>
          <tr>
            <td>Google Cloud Storage</td>
            <td>
              <code>gs://my-bucket/</code> or <code>gs://</code>
            </td>
            <td>HMAC key and secret</td>
          </tr>
          <tr>
            <td>Azure Blob Storage</td>
            <td>
              <code>az://my-container/</code> or <code>az://</code>
            </td>
            <td>Connection string</td>
          </tr>
          <tr>
            <td>Local folder</td>
            <td>
              <code>file://./files/</code>, <code>file:///data/files/</code>, or empty for the whole data root
            </td>
            <td>None</td>
          </tr>
        </tbody>
      </table>
      <p>
        Local folders are off until <code>LIZARD_DATA_ROOT</code> is set, for example <code>file:///data/files</code>. A local location is a{" "}
        <code>file://</code> URL: a relative one like <code>file://./files/</code> resolves inside the data root and is saved as its full
        path, like <code>file:///data/files/files/</code>. Paths that climb out of the data root are refused. Point the data root at a
        folder that holds only data, not at Lizard’s own data directory.
      </p>

      <h2>Connecting to a storage</h2>
      <p>
        In Settings → Connections, choose <strong>Delta Lake</strong>, <strong>Apache Iceberg</strong> or <strong>DuckDB file</strong>, pick
        the storage and enter a path. Or paste a URL: the host is the storage name, and the rest is the path inside it.
      </p>
      <Code>{`delta://<storage>/<path>
iceberg://<storage>/<path>
duckdb://<storage>/<path>`}</Code>
      <p>
        The path is joined to the storage’s location with exactly one <code>/</code>, and the form shows the result. A storage at{" "}
        <code>s3://lake</code> or <code>s3://lake/</code> with the path <code>sales</code> or <code>/sales</code> reads{" "}
        <code>s3://lake/sales</code>.
      </p>
      <p>
        Connections refer to a storage by name, so changing a storage’s location or credentials updates every connection that uses it.
        Renaming a storage leaves its connections pointing at a name that no longer exists, and they report it as not found until you update
        them. A storage can’t be deleted while connections use it.
      </p>

      <h2>Delta Lake</h2>
      <p>
        A Delta table is a folder with a <code>_delta_log</code>. Lizard reads it with DuckDB’s <code>delta</code> extension, so you always
        see the table’s current version, not leftover data files.
      </p>
      <Code>{deltaUrls}</Code>
      <p>
        By default, a connection loads the Delta tables directly inside its folder and stops there. Each folder name becomes a table name.
        To reach tables further down, point the connection at a deeper path, or choose another <strong>Layout</strong>.
      </p>

      <h3>Apache Iceberg</h3>
      <p>
        <code>iceberg://</code> works the same way as <code>delta://</code>, including layouts. An Iceberg table is a folder with a{" "}
        <code>metadata</code> folder of <code>*.metadata.json</code> files, read with DuckDB’s <code>iceberg</code> extension. Lizard reads
        the latest version: from <code>metadata/version-hint.text</code> when the table has one, otherwise from the newest metadata file.
        Tables registered in a REST catalog, Glue or Hive metastore are read by folder, not by catalog name.
      </p>

      <h3>Layouts</h3>
      <p>
        The connection form’s <strong>Layout</strong> switch decides how folders become tables. In a URL, add <code>?layout=</code> with the
        name.
      </p>
      <table>
        <thead>
          <tr>
            <th>Layout</th>
            <th>Finds tables</th>
            <th>Names</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Flat</strong> (default)
            </td>
            <td>Directly inside the folder</td>
            <td>
              Each folder is a table in <code>main</code>
            </td>
          </tr>
          <tr>
            <td>
              <strong>Recursive</strong>
            </td>
            <td>At any depth</td>
            <td>
              All in <code>main</code>, folder names joined with <code>_</code> (<code>sales/orders</code> → <code>sales_orders</code>)
            </td>
          </tr>
          <tr>
            <td>
              <strong>Hive</strong>
            </td>
            <td>At any depth</td>
            <td>Parent folders become the schema</td>
          </tr>
        </tbody>
      </table>

      <h3>Hive layout</h3>
      <p>
        With <strong>Hive</strong> chosen (<code>?layout=hive</code> in the URL), a table’s parent folders, joined with <code>_</code>,
        become its schema. This follows the default warehouse layout of Spark and Hive, so a <code>.db</code> suffix is dropped from the
        schema name:
      </p>
      <Code>{hiveLayout}</Code>
      <ul>
        <li>
          Tables at the top level stay in <code>main</code>.
        </li>
        <li>Folders inside a table are part of that table, never tables of their own.</li>
        <li>
          Searching every folder is slow on large buckets, so a connection’s list of tables is cached for 4 hours, whatever its layout.
          After adding or removing a table, choose <strong>Refresh tables</strong> in the connection’s menu to see it straight away.
        </li>
        <li>Switching away from Hive later removes the schema tables from the connection, along with anything that refers to them.</li>
      </ul>
      <p>
        Table names come from folder names. Lakes managed by Trino, Databricks or a Glue or Hive metastore often use folder names that
        differ from the names in their catalog, for example <code>orders-6f2c9a1e…</code>. Reading names from a metastore or Unity Catalog
        isn’t supported yet.
      </p>

      <h3>Keys</h3>
      <p>
        Delta Lake has no primary keys, unique constraints or indexes. To open single rows and follow links to a table, set a key in the
        table’s Settings → Edit, or choose <strong>Use as key</strong> from a column’s menu. Lizard checks that the columns have no
        duplicates and no empty values before saving it. The key is stored in Lizard, never in the lake.
      </p>

      <h2>DuckDB files</h2>
      <p>
        <code>duckdb://</code> reads any file DuckDB understands. The file’s extension decides how it is read:
      </p>
      <Code>{duckdbUrls}</Code>
      <table>
        <thead>
          <tr>
            <th>Files</th>
            <th>How they are read</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>.parquet</code>, <code>.csv</code>, <code>.tsv</code>, <code>.jsonl</code>, <code>.ndjson</code>, and compressed{" "}
              <code>.gz</code> or <code>.zst</code> CSV and JSON
            </td>
            <td>
              In place, always up to date. <code>*</code> and <code>**</code> patterns combine many files into one table.
            </td>
          </tr>
          <tr>
            <td>
              <code>.xlsx</code>, <code>.json</code>, <code>.avro</code>
            </td>
            <td>
              Copied into Lizard’s file cache once, then rebuilt when the file’s size or modified time changes. Each Excel sheet becomes a
              table.
            </td>
          </tr>
          <tr>
            <td>
              <code>.duckdb</code>, <code>.sqlite</code>
            </td>
            <td>Opened read-only. Every table is browsable, with its primary keys.</td>
          </tr>
          <tr>
            <td>
              <code>.geojson</code>, <code>.gpkg</code>, <code>.shp</code>, <code>.kml</code>, <code>.fgb</code>, <code>.gml</code>
            </td>
            <td>Read with DuckDB’s spatial extension. Geometry shows as text.</td>
          </tr>
        </tbody>
      </table>
      <ul>
        <li>
          <strong>Column names row.</strong> For CSV, TSV and Excel, set the row that holds the column names. Rows above it, such as a title
          line, are skipped. <code>0</code> means the file has no column names.
        </li>
        <li>
          <strong>Big workbooks.</strong> A workbook in cloud storage is downloaded to disk, never into memory, each time it changes. The
          copy is built once and shared across instances through the <Link href="/docs/integrations/cache">cache</Link>.
        </li>
        <li>
          <strong>Extensions are matched exactly.</strong> Old <code>.xls</code> workbooks, and <code>.db</code> files of unknown type,
          aren’t supported. Re-save as <code>.xlsx</code>, or rename the file to <code>.sqlite</code> or <code>.duckdb</code>.
        </li>
        <li>
          The first time a SQLite or spatial file is opened, DuckDB downloads its extension. Servers without internet access need it
          installed in advance.
        </li>
      </ul>

      <h2>Querying</h2>
      <p>
        Storage tables are addressed like any other: <code>orders</code> on the connection itself, or <code>connection.schema.table</code>{" "}
        in a federated query. This joins a Delta table against a live Postgres database:
      </p>
      <Code>{federatedJoin}</Code>

      <h2>Access and isolation</h2>
      <ul>
        <li>Only admins see storages. Everyone else reaches the data through connections, which teams grant as usual.</li>
        <li>
          Each connection’s DuckDB session is locked to its own file or folder, so a query can’t read anything else in the storage, even
          with <code>read_csv</code>.
        </li>
        <li>Tables a storage’s credentials can’t read are skipped and logged, and the rest of the connection still loads.</li>
      </ul>

      <h2>Settings</h2>
      <table>
        <thead>
          <tr>
            <th>Variable</th>
            <th>Default</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>LIZARD_DATA_ROOT</code>
            </td>
            <td>unset</td>
            <td>Folder local storages may read from. Local folders are off without it.</td>
          </tr>
          <tr>
            <td>
              <code>LIZARD_STORAGE_TIMEOUT</code>
            </td>
            <td>120000</td>
            <td>Limit for listing files, checking versions and loading a storage connection</td>
          </tr>
          <tr>
            <td>
              <code>LIZARD_FILE_CACHE_BUILD_TIMEOUT</code>
            </td>
            <td>1800000</td>
            <td>Limit for copying a big file into the cache</td>
          </tr>
          <tr>
            <td>
              <code>LIZARD_LAKE_TABLES_CACHE_TTL_SECONDS</code>
            </td>
            <td>14400</td>
            <td>How long a lake connection’s list of tables is cached (60 s to 30 days)</td>
          </tr>
        </tbody>
      </table>
      <p>
        For uploading files through the browser instead, see <Link href="/docs/integrations/file-storage">File uploads</Link>.
      </p>
    </Prose>
  );
}
