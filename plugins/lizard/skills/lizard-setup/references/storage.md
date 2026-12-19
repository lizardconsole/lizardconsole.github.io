# Storage: Delta Lake, Iceberg and files

Lizard reads files where they live through DuckDB. There are two mechanisms.

## 1. Storages (Settings → Storage)

A storage is a bucket, container or folder plus the credentials to read it, registered once by an admin next to Connections. Secrets are encrypted with `LIZARD_ENCRYPTION_KEY` and never sent back to the browser. **Test connection** checks the location.

| Provider                           | Location                                                                            | Credentials                                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| S3 or S3-compatible, such as MinIO | `s3://my-bucket/` or `s3://`                                                        | Access key and secret, or none for a public bucket; optional region, endpoint, URL style, SSL |
| Google Cloud Storage               | `gs://my-bucket/` or `gs://`                                                        | HMAC key and secret                                                                           |
| Azure Blob Storage                 | `az://my-container/`, `abfss://container@account.dfs.core.windows.net/`, or `az://` | Connection string                                                                             |
| Local folder                       | `file://./files/`, `file:///data/files/`, or empty                                  | None                                                                                          |

- A location without a bucket or container covers the whole account; each connection path then starts with the bucket. Whole-account storages can't be tested.
- Local folders are off until `LIZARD_DATA_ROOT` is set (a `file://` URL). Locations must stay inside it. Don't point it at Lizard's own data directory.
- Connections refer to a storage by name. Renaming a storage breaks its connections until they are updated; a storage in use can't be deleted.

### Connecting to a storage

In Settings → Connections choose **Delta Lake**, **Apache Iceberg** or **DuckDB file**, or paste a URL whose host is the storage name:

```text
delta://<storage>/<path>
iceberg://<storage>/<path>
duckdb://<storage>/<path>
```

**Delta Lake**: every folder containing `_delta_log` becomes a table, read at its current version with DuckDB's `delta` extension. **Iceberg**: folders with `metadata/*.metadata.json`, read with the `iceberg` extension; tables are found by folder, not through a REST, Glue or Hive catalog.

The connection form's **Layout** switch decides how folders become tables (or `?layout=` on the URL):

| Layout         | Finds tables               | Names                                                                                         |
| -------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| Flat (default) | Directly inside the folder | Each folder is a table in `main`                                                              |
| Recursive      | At any depth               | All in `main`, folder names joined with `_` (`sales/orders` → `sales_orders`)                 |
| Hive           | At any depth               | Parent folders become the schema (`sales/orders` → `sales.orders`); a `.db` suffix is dropped |

Hive follows the default warehouse layout of Spark and Hive. The table list is cached for every layout (`LIZARD_LAKE_TABLES_CACHE_TTL_SECONDS`, default `14400`); use **Refresh tables** after adding tables.

Delta tables have no primary keys. To open single rows and follow links, set a key on the table (Settings → Edit, or **Use as key** on a column). It is stored in Lizard, never in the lake.

**DuckDB files**: the extension decides how a file is read.

- `.parquet`, `.csv`, `.tsv`, `.jsonl`, `.ndjson`: read in place. `*` and `**` combine files into one table.
- CSV, TSV, JSON and JSONL/NDJSON may also be `.gz` or `.zst` compressed.
- `.xlsx` (each sheet a table), `.json`, `.avro`: copied into Lizard's file cache once, rebuilt when the file changes.
- `.duckdb`, `.sqlite`: opened read-only.
- `.geojson`, `.gpkg`, `.shp`, `.kml`, `.fgb`, `.gml`: through DuckDB's spatial extension.
- `.xls` and `.db` aren't supported; re-save as `.xlsx`, or rename to `.sqlite`/`.duckdb`.
- SQLite and spatial files need DuckDB to download an extension the first time; air-gapped servers must install it in advance.

All storage connections are read-only, and each connection's DuckDB session is locked to its own path.

Related settings: `LIZARD_STORAGE_TIMEOUT` (default `120000`), `LIZARD_FILE_CACHE_BUILD_TIMEOUT` (default `1800000`).

## 2. Browser uploads (`LIZARD_STORAGE_URL`)

Turns on the **File** tab for uploading files through the browser.

| Value                                            | Backend                                                                                   |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `file://./data` or `file:///var/lib/lizard/data` | Local directory                                                                           |
| `s3://<key>:<secret>@<host>/<bucket>`            | S3 or S3-compatible; options `region`, `use_ssl=false`, `url_style=path\|vhost`, `prefix` |

```text
LIZARD_STORAGE_URL=s3://minio:<password>@minio:9000/lizard?use_ssl=false
```

With several instances use S3, not a local folder. With Redis, a prepared copy of each file is shared between instances up to `LIZARD_FILE_CACHE_SHARE_MAX_BYTES` (default 256 MB).

## Querying

Storage tables join like any other connection in federated SQL:

```sql
SELECT c.country, sum(o.total) AS revenue
FROM lake.sales.orders o
JOIN users_service.public.customers c ON c.id = o.customer_id
GROUP BY 1
```
