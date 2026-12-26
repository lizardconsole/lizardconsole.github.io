import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Configuration",
  description: "Every environment variable Lizard reads, with its default, grouped by what it affects."
};

interface Setting {
  name: string;
  value: string;
  about: string;
}

interface SettingGroup {
  title: string;
  settings: Setting[];
}

const GROUPS: SettingGroup[] = [
  {
    title: "Core",
    settings: [
      { name: "LIZARD_ENCRYPTION_KEY", value: "required", about: "Encrypts stored database passwords. Lizard won't start without it." },
      { name: "LIZARD_LLM_URL", value: "unset", about: "LLM endpoint. AI features are off while it's unset." },
      {
        name: "LIZARD_METADATA_URL",
        value: "sqlite://./data/lizard.sqlite",
        about: "Where Lizard keeps its own state: SQLite or Postgres."
      },
      { name: "LIZARD_METADATA_POOL_MAX_SIZE", value: "10", about: "Most Postgres connections each instance opens for metadata." },
      {
        name: "LIZARD_METADATA_CACHE_TTL_SECONDS",
        value: "3600",
        about: "How long an instance keeps metadata in memory before re-reading it."
      },
      {
        name: "LIZARD_CACHE_URL",
        value: "SQLite in the temp folder",
        about: "Cache store: SQLite, or Redis to share it between instances."
      },
      {
        name: "LIZARD_QUERY_STALE_SECONDS",
        value: "86400",
        about: "How long an expired cached result may still be served while it refreshes. 0 turns this off."
      },
      {
        name: "LIZARD_FILE_CACHE_SHARE_MAX_BYTES",
        value: "268435456",
        about: "Largest file-connection copy shared between instances through Redis."
      },
      { name: "LIZARD_STORAGE_URL", value: "unset", about: "Where uploaded files live: a local folder or S3." },
      {
        name: "LIZARD_DATA_ROOT",
        value: "unset",
        about: "Folder that local storages may point inside. Local storages are refused while it's unset."
      },
      { name: "LIZARD_DUCKDB_URL", value: "memory://", about: "DuckDB engine: in-process, spilling to a folder, or a DuckDB server." },
      { name: "LIZARD_FEATURES", value: "import,export", about: "Optional features: import, export, backup, or none." }
    ]
  },
  {
    title: "Sign-in",
    settings: [
      { name: "LIZARD_AUTH_MODE", value: "password, or sso with an SSO URL", about: "password, sso or hybrid." },
      { name: "LIZARD_SSO_URL", value: "unset", about: "OpenID Connect provider. Required for sso and hybrid." },
      { name: "LIZARD_PUBLIC_URL", value: "from request headers", about: "Public URL used to build the SSO redirect URI." },
      { name: "LIZARD_COOKIE_SECURE", value: "false", about: "Send the session cookie over HTTPS only. Set it to true in production." },
      { name: "LIZARD_SSO_SESSION_TTL_DAYS", value: "1", about: "How long an SSO sign-in stays valid." },
      { name: "LIZARD_PASSWORD_SESSION_TTL_DAYS", value: "30", about: "How long a password sign-in stays valid." },
      { name: "LIZARD_ADMIN_PASSWORD", value: "unset", about: "Creates or resets an admin account at every start while set." },
      { name: "LIZARD_ADMIN_EMAIL", value: "admin@lizard.local", about: "That admin account's email, in lowercase." }
    ]
  },
  {
    title: "Logging",
    settings: [
      { name: "LIZARD_LOG_LEVEL", value: "info", about: "fatal, error, warn, info, debug, trace or silent." },
      { name: "LIZARD_LOG_PRETTY", value: "true outside production", about: "Readable log lines instead of JSON." },
      { name: "LIZARD_LOG_QUERIES", value: "false", about: "Log every SQL statement. Needs LIZARD_LOG_LEVEL=debug." },
      { name: "LIZARD_LOG_QUERY_PARAMS", value: "false", about: "Include parameter values in those logs. These are row data." },
      { name: "LIZARD_LOG_AI_CALLS", value: "false", about: "Log every LLM call's full input and output. Needs debug." },
      { name: "LIZARD_SLOW_QUERY_THRESHOLD", value: "500", about: "Warn about any query slower than this. Always on." }
    ]
  },
  {
    title: "Audit log",
    settings: [
      { name: "LIZARD_AUDIT_READ_RETENTION_DAYS", value: "30", about: "Days to keep successful queries. 0 keeps them until the row cap." },
      { name: "LIZARD_AUDIT_WRITE_RETENTION_DAYS", value: "365", about: "Days to keep writes and errors. 0 never prunes by age." },
      { name: "LIZARD_AUDIT_MAX_ROWS", value: "1000000", about: "Most audit rows kept. 0 removes the cap." },
      { name: "LIZARD_AUDIT_PRUNE_EVERY_N_WRITES", value: "500", about: "How often pruning runs, in audit writes. 0 turns it off." },
      { name: "LIZARD_AUDIT_BATCH_SIZE", value: "50", about: "Audit entries written per batch. 1 writes each one at once." },
      { name: "LIZARD_AUDIT_FLUSH_INTERVAL", value: "1000", about: "Longest an audit entry waits before being written." },
      { name: "LIZARD_AUDIT_VACUUM_THRESHOLD", value: "0.2", about: "Share of the table a prune must free before VACUUM runs." }
    ]
  },
  {
    title: "Queries and connections",
    settings: [
      { name: "LIZARD_RESULT_MAX_ROWS", value: "1000", about: "Most rows a read query returns." },
      { name: "LIZARD_QUERY_BATCH_MAX_SIZE", value: "100", about: "Most queries in one batch request, such as a dashboard's panels." },
      { name: "LIZARD_SINGLE_QUERY_CONCURRENCY_PER_CONNECTION", value: "8", about: "Queries run at once against one connection." },
      { name: "LIZARD_DATABASE_ACQUIRE_TIMEOUT", value: "7000", about: "Longest a query waits for a free database connection." },
      { name: "LIZARD_DATABASE_CANCEL_TIMEOUT", value: "2000", about: "Longest a cancel request may take." },
      { name: "LIZARD_POOL_IDLE_TTL", value: "1800000", about: "A connection's pool, or its DuckDB, closes after going unused this long." },
      { name: "LIZARD_POOL_MIN_SIZE", value: "1", about: "Sockets each pool keeps open while idle, so the next query skips connecting." },
      {
        name: "LIZARD_POOL_READ_MAX_SIZE",
        value: "12",
        about: "Most read sockets one connection opens per Lizard process. Must exceed the per-connection query concurrency."
      },
      { name: "LIZARD_POOL_WRITE_MAX_SIZE", value: "5", about: "Most write sockets one connection opens per Lizard process." },
      {
        name: "LIZARD_DUCKDB_MEMORY_LIMIT",
        value: "2GB",
        about: "Memory cap for each embedded DuckDB, in any size DuckDB accepts (512MB, 4G, 2GiB, 80%); larger work spills to disk."
      },
      { name: "LIZARD_DUCKDB_THREADS", value: "4", about: "Threads for each embedded DuckDB." },
      {
        name: "LIZARD_DUCKDB_MAX_INSTANCES",
        value: "50",
        about: "Most file, storage or MongoDB-SQL DuckDBs kept open; the least recently used closes first."
      },
      { name: "LIZARD_POSTGRES_READ_STATEMENT_TIMEOUT", value: "30000", about: "Postgres statement_timeout for reads." },
      { name: "LIZARD_POSTGRES_WRITE_STATEMENT_TIMEOUT", value: "15000", about: "Postgres statement_timeout for writes." },
      { name: "LIZARD_POSTGRES_IDLE_IN_TRANSACTION_TIMEOUT", value: "15000", about: "Postgres idle_in_transaction_session_timeout." },
      { name: "LIZARD_POSTGRES_CONNECT_TIMEOUT", value: "8000", about: "Longest opening a Postgres connection may take." },
      { name: "LIZARD_MYSQL_READ_MAX_EXECUTION_TIME", value: "30000", about: "MySQL max_execution_time for reads." },
      { name: "LIZARD_MYSQL_WRITE_LOCK_WAIT_TIMEOUT_SECONDS", value: "15", about: "MySQL innodb_lock_wait_timeout for writes." },
      { name: "LIZARD_FEDERATED_QUERY_TIMEOUT", value: "45000", about: "Longest a cross-connection query may run." },
      { name: "LIZARD_FEDERATED_QUERY_CONCURRENCY", value: "8", about: "Cross-connection queries run at once." },
      {
        name: "LIZARD_EXACT_COUNT_ROW_LIMIT",
        value: "100000",
        about: "Smaller tables get an exact row count; bigger ones show an estimate."
      },
      { name: "LIZARD_MONGO_COLLECTION_INTROSPECT_CONCURRENCY", value: "6", about: "MongoDB collections sampled at once." },
      { name: "LIZARD_MONGO_MAX_DISTINCT_CHILD_KEYS", value: "50", about: "Keys listed under one nested MongoDB field." }
    ]
  },
  {
    title: "Schemas, storage and files",
    settings: [
      { name: "LIZARD_CATALOG_CACHE_TTL", value: "300000", about: "How long a connection's schema catalog is cached on the server." },
      {
        name: "LIZARD_CATALOG_CACHE_MAX_COLUMNS",
        value: "400000",
        about: "Columns kept in the in-memory catalog cache, across connections."
      },
      { name: "LIZARD_CATALOG_INTROSPECT_CONCURRENCY", value: "8", about: "Connections read at once when building catalogs." },
      { name: "LIZARD_CATALOG_INTROSPECT_TIMEOUT", value: "20000", about: "Longest reading one connection's schema may take." },
      { name: "LIZARD_SCHEMA_META_STALE_TIME", value: "3600000", about: "How long the browser keeps a schema before refetching it." },
      { name: "LIZARD_TABLE_SSR_TIMEOUT", value: "1500", about: "Longest the table page waits for its schema on the server." },
      { name: "LIZARD_TABLE_SSR_MAX_COLUMNS", value: "5000", about: "Skip that server-side loading for bigger schemas." },
      { name: "LIZARD_DATABASE_SIZE_TIMEOUT", value: "5000", about: "Longest the browse page waits for a database's size." },
      {
        name: "LIZARD_LAKE_TABLES_CACHE_TTL_SECONDS",
        value: "14400",
        about: "How long a storage connection's tables are cached. Refresh rebuilds it."
      },
      { name: "LIZARD_STORAGE_TIMEOUT", value: "120000", about: "Longest one storage operation may run." },
      { name: "LIZARD_FILE_CACHE_BUILD_TIMEOUT", value: "1800000", about: "Longest building a file connection's DuckDB copy may take." }
    ]
  },
  {
    title: "Pages, pickers and the browser",
    settings: [
      { name: "LIZARD_DEFAULT_PAGE_SIZE", value: "48", about: "Rows or cards per page in browse, kanban and the dashboard list." },
      { name: "LIZARD_PAGE_MAX_SIZE", value: "100", about: "Largest page a request may ask for." },
      { name: "LIZARD_TAG_FILTER_MAX_TAGS", value: "20", about: "Most tags in one dashboard list filter." },
      { name: "LIZARD_CONNECTION_PICKER_SELECT_THRESHOLD", value: "12", about: "Up to this many connections the picker is a plain list." },
      { name: "LIZARD_SCHEMA_PICKER_SELECT_THRESHOLD", value: "12", about: "The same for schemas." },
      { name: "LIZARD_SQL_COMPLETION_MAX_CONNECTIONS", value: "4", about: "Connections whose tables feed SQL autocomplete." },
      { name: "LIZARD_CLIENT_CACHE_MAX_BYTES", value: "5242880", about: "Largest value the browser may save in the shared cache." }
    ]
  },
  {
    title: "Dashboards",
    settings: [
      { name: "LIZARD_DEFAULT_PANEL_WIDTH", value: "6", about: "Width of a new panel, in grid columns out of 12." },
      { name: "LIZARD_DEFAULT_PANEL_HEIGHT", value: "8", about: "Height of a new panel, in grid rows." },
      { name: "LIZARD_SAVED_RESULT_PANEL_WIDTH", value: "12", about: "Panel width when a query result becomes a new dashboard." },
      { name: "LIZARD_SAVED_RESULT_PANEL_HEIGHT", value: "12", about: "Its height." },
      { name: "LIZARD_DASHBOARD_MAX_PINNED", value: "5", about: "Pinned dashboards shown in the sidebar." },
      {
        name: "LIZARD_DEFAULT_PANEL_CACHE_SECONDS",
        value: "60",
        about: "How long a panel's result is cached unless the panel says otherwise."
      },
      { name: "LIZARD_DEFAULT_VARIABLE_OPTIONS_CACHE_SECONDS", value: "300", about: "The same for a variable's options." },
      { name: "LIZARD_VARIABLE_OPTIONS_MAX_ROWS", value: "500", about: "Most options a variable's query returns." },
      { name: "LIZARD_PANEL_REFRESH_MAX_JITTER", value: "5000", about: "Auto-refreshing panels are spread over up to this long." }
    ]
  },
  {
    title: "Row history and preferences",
    settings: [
      { name: "LIZARD_HISTORY_MAX_REVISIONS", value: "10", about: "Revisions kept per edited row. 0 turns row history off." },
      { name: "LIZARD_HISTORY_BATCH_SIZE", value: "500", about: "History entries written per batch." },
      { name: "LIZARD_HISTORY_FLUSH_INTERVAL", value: "1000", about: "Longest a history entry waits before being written." },
      { name: "LIZARD_PREFS_BATCH_SIZE", value: "500", about: "Preference changes written per batch." },
      { name: "LIZARD_PREFS_FLUSH_INTERVAL", value: "1000", about: "Longest a preference change waits before being written." }
    ]
  },
  {
    title: "Exports and imports",
    settings: [
      { name: "LIZARD_EXPORT_BATCH_SIZE", value: "5000", about: "Rows read per batch while an export streams." },
      { name: "LIZARD_EXPORT_STREAM_TOKEN_TTL_SECONDS", value: "60", about: "How long an export's single-use download link stays valid." },
      { name: "LIZARD_IMPORT_BATCH_SIZE", value: "1000", about: "Rows per insert batch, lowered automatically for parameter limits." },
      { name: "LIZARD_IMPORT_JSON_MAX_BYTES", value: "10485760", about: "Largest .json array file accepted." },
      { name: "LIZARD_IMPORT_MAX_ERRORS", value: "1000", about: "An import stops after this many failed rows." },
      { name: "LIZARD_IMPORT_MAX_ERROR_DETAILS", value: "100", about: "Failed rows reported in detail. The total is always reported." }
    ]
  },
  {
    title: "Time zones",
    settings: [
      { name: "LIZARD_DEFAULT_TIMEZONE", value: "UTC", about: "Time zone used until the browser reports its own." },
      { name: "LIZARD_TIMEZONE_COOKIE", value: "lizard_tz", about: "Name of the cookie holding the browser's time zone, in lowercase." },
      { name: "LIZARD_TIMEZONE_COOKIE_MAX_AGE_SECONDS", value: "31536000", about: "How long that cookie lasts." }
    ]
  },
  {
    title: "AI",
    settings: [
      { name: "LIZARD_LLM_DEFAULT_TEMPERATURE", value: "0.3", about: "Model temperature unless a request sets one." },
      { name: "LIZARD_LLM_PROMPT_CACHE_TTL", value: "1h", about: "Anthropic prompt cache lifetime: 5m or 1h." },
      { name: "LIZARD_LLM_MAX_EXPLORATION_STEPS", value: "8", about: "Tool calls the AI may make for one question." },
      { name: "LIZARD_LLM_MAX_EXPLORATION_STEPS_CEILING", value: "40", about: "The most a person may raise that to." },
      { name: "LIZARD_LLM_MAX_QUERY_RETRIES", value: "3", about: "Times the AI may fix and rerun a failed query." },
      { name: "LIZARD_LLM_MAX_SCOPE_CONNECTIONS", value: "50", about: "Most connections one question may use." },
      { name: "LIZARD_LLM_QUERY_HISTORY_MESSAGES", value: "24", about: "Earlier chat messages sent with each question." },
      { name: "LIZARD_LLM_SKELETON_CHAR_BUDGET", value: "60000", about: "Size of the schema summary sent to the model." },
      { name: "LIZARD_LLM_SEARCH_DBML_CHAR_BUDGET", value: "6000", about: "Size of one table search result sent to the model." },
      { name: "LIZARD_LLM_DASHBOARD_MAX_EXPLORATION_STEPS", value: "6", about: "Tool calls while planning a generated dashboard." },
      { name: "LIZARD_LLM_DASHBOARD_OUTLINE_CHAR_BUDGET", value: "30000", about: "Size of the schema summary used to plan it." },
      { name: "LIZARD_LLM_DASHBOARD_PANEL_CONCURRENCY", value: "3", about: "Panels generated at once." },
      { name: "LIZARD_LLM_DASHBOARD_PANEL_STEPS_CEILING", value: "10", about: "Most tool calls per generated panel." },
      { name: "LIZARD_LLM_DASHBOARD_VALIDATION_CONCURRENCY", value: "6", about: "Generated panels checked at once." },
      { name: "LIZARD_LLM_PANEL_FIX_MAX_STEPS", value: "4", about: "Tool calls while fixing a panel whose query failed." },
      { name: "LIZARD_LLM_PANEL_FIX_MAX_STEPS_CEILING", value: "10", about: "The most that may be raised to." },
      { name: "LIZARD_LLM_DOCTOR_TABLE_BATCH_SIZE", value: "25", about: "Tables the schema doctor sends per model call." },
      { name: "LIZARD_LLM_DOCTOR_BATCH_CHAR_BUDGET", value: "24000", about: "Size of one doctor batch." },
      { name: "LIZARD_LLM_DOCTOR_CONCURRENCY", value: "4", about: "Doctor batches run at once." },
      { name: "LIZARD_LLM_DOCTOR_MAX_TAGS_PER_TABLE", value: "4", about: "Tags the doctor may suggest per table." },
      { name: "LIZARD_LLM_DOCTOR_CANDIDATE_TABLES", value: "12", about: "Tables considered as the target of one possible relationship." },
      { name: "LIZARD_LLM_DOCTOR_NAME_INDEX_CHAR_BUDGET", value: "20000", about: "Size of the table-name list the doctor sees." },
      { name: "LIZARD_LLM_DOCTOR_BATCH_TIMEOUT", value: "180000", about: "Longest one doctor batch may run." },
      { name: "LIZARD_LLM_DOCTOR_PROBE_TIMEOUT", value: "15000", about: "Longest one relationship check may run, up to 30000." },
      { name: "LIZARD_LLM_DOCTOR_CACHE_TTL_SECONDS", value: "604800", about: "How long doctor results are kept." },
      { name: "LIZARD_LLM_INDEX_DOCTOR_BATCH_SIZE", value: "20", about: "Query groups the index doctor sends per model call." },
      { name: "LIZARD_LLM_INDEX_DOCTOR_BATCH_CHAR_BUDGET", value: "30000", about: "Size of one index doctor batch." },
      { name: "LIZARD_LLM_INDEX_DOCTOR_CONCURRENCY", value: "4", about: "Index doctor batches run at once." }
    ]
  }
];

export default function ConfigurationPage() {
  return (
    <Prose>
      <h1>Configuration</h1>
      <p>
        Lizard is configured entirely with environment variables. Only <code>LIZARD_ENCRYPTION_KEY</code> is required; the rest have
        defaults that suit most installs. Set them in <code>.env</code>, with <code>-e</code> on <code>docker run</code>, or under{" "}
        <code>environment:</code> in Compose.
      </p>

      <h2>Naming rules</h2>
      <ul>
        <li>
          Every setting starts with <code>LIZARD_</code>.
        </li>
        <li>
          Durations are in milliseconds unless the name ends in <code>_SECONDS</code> or <code>_DAYS</code>:{" "}
          <code>LIZARD_STORAGE_TIMEOUT=120000</code> is two minutes.
        </li>
        <li>
          Limits are written <code>&lt;area&gt;_MAX_&lt;what&gt;</code> (<code>LIZARD_RESULT_MAX_ROWS</code>), defaults start with{" "}
          <code>DEFAULT_</code>, and group sizes end in <code>_BATCH_SIZE</code>.
        </li>
        <li>
          Switches take <code>true</code>, <code>false</code>, <code>1</code> or <code>0</code>, and choices are lowercase:{" "}
          <code>LIZARD_LOG_LEVEL=debug</code>, not <code>DEBUG</code>.
        </li>
        <li>
          Settings that take a path are URLs. See <Link href="/docs/installation/metadata">Metadata database</Link> for how to write
          relative and absolute paths.
        </li>
      </ul>
      <p>
        Values are used exactly as written, and only a setting that isn&apos;t there at all gets its default. Lizard checks numbers,
        switches, choices and lists at startup. A value it can&apos;t use stops it with an error naming the setting:
      </p>
      <Code>{`Error: LIZARD_LOG_LEVEL must be one of fatal, error, warn, info, debug, trace, silent (got "DEBUG")`}</Code>
      <p>That includes values that look harmless:</p>
      <ul>
        <li>
          an empty value: <code>LIZARD_LOG_QUERIES=</code>
        </li>
        <li>
          a space: <code>LIZARD_PAGE_MAX_SIZE= 100</code>, or <code>LIZARD_FEATURES=import, export</code>
        </li>
        <li>
          a number not written plainly: <code>05</code>, <code>1e3</code>
        </li>
      </ul>
      <p>
        To use a default, leave the setting out or comment it out. <code>.env.example</code> ships with every optional setting commented
        out.
      </p>

      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          <table>
            <thead>
              <tr>
                <th>Variable</th>
                <th>Default</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              {group.settings.map((setting) => (
                <tr key={setting.name}>
                  <td>
                    <code>{setting.name}</code>
                  </td>
                  <td>{setting.value}</td>
                  <td>{setting.about}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </Prose>
  );
}
