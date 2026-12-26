import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Features",
  description:
    "The full tour: connections, browsing and filters, timezone-correct timestamps, AI Explore, dashboards, and the limits that keep it all bounded at fleet scale."
};

export default function FeaturesPage() {
  return (
    <Prose>
      <h1>Features</h1>
      <p>
        The full tour of what Lizard does today. Every section here describes shipped behaviour — see the{" "}
        <Link href="/docs/roadmap">roadmap</Link> for what isn&apos;t built yet.
      </p>

      <h2>Connections</h2>
      <ul>
        <li>
          <strong>Postgres, MySQL, and MongoDB</strong> side by side in one console, mixed freely across services.
        </li>
        <li>
          <strong>Delta Lake and files in place</strong> — register S3, Google Cloud Storage, Azure Blob or a local folder once, then query
          Delta tables, Parquet, CSV, Excel, SQLite and DuckDB files without uploading them. See{" "}
          <Link href="/docs/integrations/storage">Storage</Link>.
        </li>
        <li>
          <strong>Two roles per connection</strong> — a read role and a write role, with separate credentials. Analytics, AI, and charts
          only ever get the read one.
        </li>
        <li>
          <strong>Credentials encrypted at rest</strong> (AES-256-GCM) in Lizard&apos;s own metadata database. Nothing is written to your
          databases.
        </li>
        <li>
          <strong>Searchable, paged pickers</strong> — every place you choose a connection is a combobox that searches server-side, because
          a fleet has more connections than a dropdown can hold.
        </li>
      </ul>

      <h2>Browsing and editing</h2>
      <p>
        The whole CRUD UI is derived from schema introspection — no per-table configuration, no generated admin scaffolding to maintain.
      </p>
      <ul>
        <li>Browse, filter, sort, and edit every table across every schema and database.</li>
        <li>
          <strong>Sizes at a glance</strong>: every table card shows its row estimate and on-disk size (data plus indexes), and the
          connection header shows the database&apos;s total size. Sort tables by name, size or rows; the choice stays in the URL, so a link
          opens the same view. Sizes come from the database&apos;s own statistics, so nothing is scanned.
        </li>
        <li>
          <strong>Keys &amp; indexes</strong> on one page per table: primary key, unique constraints and indexes with their columns in
          order, marked partial, by method, invalid, or with a MongoDB <strong>TTL</strong> (&quot;expires after 30 days&quot;), plus a
          summary of the columns that are fast to sort and filter by.
        </li>
        <li>
          <strong>Reference columns render as labels, not ids</strong> — a foreign key (real or virtual) becomes a searchable picker showing
          the display column you nominate, falling back to the raw value when a row has no label.
        </li>
        <li>
          <strong>Virtual relationships</strong> let you declare a foreign key that doesn&apos;t exist in the database — including across
          connections and engines. They live in Lizard&apos;s metadata, never in your schema.
        </li>
        <li>Per-table &quot;Customize&quot; settings: display column, hidden columns, labels, and virtual relationships.</li>
        <li>
          <strong>Five view types</strong>, offered from the table&apos;s own columns: table, kanban (grouped by a status or enum), gallery
          (tables with images), calendar (date and time columns) and tree (a self-referencing <code>parent_id</code>).
        </li>
        <li>
          <strong>Saved filters</strong> bundle filters, sort, search, visible columns and view type under a name you can share. Each one
          keeps its own state, so opening it never disturbs the filters you were using.
        </li>
        <li>
          <strong>Bulk actions</strong>: select rows to edit or delete them together, or duplicate a row as the start of a new one.
        </li>
        <li>
          <strong>Many-to-many links</strong>: junction tables are detected from their two foreign keys and shown as linked records on the
          record page.
        </li>
        <li>
          <strong>Comments on records</strong>, stored in Lizard, on any row in any database.
        </li>
        <li>
          <strong>Record history</strong>: every create, update and delete is kept as a revision with who made it and when, so you can see
          how a row changed. The last 10 revisions per row are kept by default (<code>LIZARD_HISTORY_MAX_REVISIONS</code>).
        </li>
        <li>
          <strong>Import CSV, JSON or NDJSON</strong> into a table, written through the same single-database write path as every other edit.
        </li>
        <li>
          <strong>⌘K search</strong> jumps to any table or record; type <code>connection/table</code> to scope it.
        </li>
        <li>
          <strong>Export to CSV or JSON</strong>, honoring the current filters, sort, search, and which columns you have visible. Pick a row
          limit, and optionally export any foreign key as a resolved &quot;(label)&quot; column alongside the raw value. A result under the
          row-limit threshold streams straight back as a download; a larger one becomes a background job with a cancel button, tracked from
          anywhere in the app until you come back to download it from Settings → Exports.
        </li>
      </ul>

      <h2>Filters</h2>
      <p>
        Filters are built from the column&apos;s real type, so a text column and a timestamp column get different controls and different
        semantics.
      </p>

      <h3>Dates and times mean the whole day</h3>
      <p>
        A timestamp filter has a date picker and a <em>separate, optional</em> time picker. Most of the time you only want the date — so
        leaving the time blank means what you&apos;d expect it to mean:
      </p>
      <table>
        <thead>
          <tr>
            <th>You pick</th>
            <th>Lizard runs</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>= 2026-01-01</code> (no time)
            </td>
            <td>
              the entire day — <code>&gt;= 2026-01-01 00:00:00</code> and <code>&lt; 2026-01-02 00:00:00</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&gt; 2026-01-01</code> (no time)
            </td>
            <td>after the end of that day</td>
          </tr>
          <tr>
            <td>
              <code>&lt; 2026-01-01</code> (no time)
            </td>
            <td>before the start of that day</td>
          </tr>
          <tr>
            <td>
              <code>between</code> two dates
            </td>
            <td>start of the first day → end of the last day</td>
          </tr>
          <tr>
            <td>either side with a time</td>
            <td>that exact instant; the other side still expands to its day boundary</td>
          </tr>
        </tbody>
      </table>
      <p>
        The expansion is deliberately a half-open range rather than a cast like <code>DATE(created_at) = &#39;2026-01-01&#39;</code>:
        wrapping the column in a function makes the predicate unsargable, so any index on that column stops being usable. A range comparison
        keeps the index in play, which is the difference between an index seek and a sequential scan on a large table.
      </p>
      <p>
        The same rules drive the dashboard date-range picker: <code>from</code> is the start of its day, <code>to</code> is the end of its
        day, times are optional on both ends, and a time you didn&apos;t pick never shows up in the label or the URL.
      </p>

      <h2>Timezones</h2>
      <p>
        A date range is meaningless without a timezone: &quot;yesterday&quot; in Berlin and &quot;yesterday&quot; in Chicago select
        different rows. Lizard resolves this once, at the session level, instead of converting timestamps ad hoc in a dozen places.
      </p>
      <ul>
        <li>The browser&apos;s IANA timezone is captured and sent with each request.</li>
        <li>
          The server validates it against the platform&apos;s own timezone database and falls back to UTC if it isn&apos;t a zone it
          recognises — the value ends up in a database session setting, so it is treated as untrusted input.
        </li>
        <li>
          Each pooled connection has its session timezone set to match, lazily and only when it changes: <code>SET TimeZone</code> on
          Postgres, <code>SET time_zone</code> on MySQL, and the equivalent on the embedded DuckDB used for federated queries.
        </li>
        <li>Timezone is part of the query cache key, so two people in different zones never see each other&apos;s results.</li>
      </ul>
      <p>
        The upshot: day boundaries, <code>date_trunc</code> buckets in charts, and rendered <code>timestamptz</code> values all agree with
        each other and with your wall clock, without any timestamp arithmetic in application code.
      </p>

      <h2>AI Explore</h2>
      <p>
        Ask a question in plain English; an agent works out the query. Claude is the default, with OpenAI and Gemini also supported. See{" "}
        <Link href="/docs/architecture">Architecture</Link> for the tool loop itself — what follows is what makes it fast enough to sit in
        front of.
      </p>
      <ul>
        <li>
          <strong>Bring your own OpenAI-compatible endpoint.</strong> On the OpenAI provider, <code>OPENAI_BASE_URL</code> points the model
          client at a LiteLLM proxy, Azure OpenAI, or any self-hosted gateway instead of api.openai.com — for keeping model calls on
          infrastructure you control.
        </li>
        <li>
          <strong>Never a schema dump.</strong> The model starts from a name-only skeleton — connections, schemas, table names, no columns —
          and pulls detail on demand with <code>search_schema</code>, <code>describe_table</code>, and <code>get_relations</code>.
        </li>
        <li>
          <strong>The skeleton is tiered and budgeted.</strong> It&apos;s generated lazily and stops the moment it hits its size budget,
          marking itself truncated rather than blowing the context window on a fleet that doesn&apos;t fit. Search still reaches everything
          that was cut.
        </li>
        <li>
          <strong>Prompt caching.</strong> The stable prefix — instructions and skeleton — is marked for caching, so follow-up turns in the
          same session skip re-reading it.
        </li>
        <li>
          <strong>The catalog is served stale while it refreshes.</strong> Past its TTL you get the last known schema immediately and the
          re-introspection happens behind you, so only the very first question about a connection ever waits on introspection.
        </li>
        <li>
          <strong>Live streaming and a real Stop.</strong> Every step streams as it happens, and stopping aborts the in-flight model call{" "}
          <em>and</em> cancels the database work it started.
        </li>
        <li>
          <strong>The SQL is always shown</strong>, always editable, and always runs through the same Guard and read-only role as anything
          you typed yourself.
        </li>
      </ul>

      <h2>AI that does the setup</h2>
      <p>
        Beyond answering questions, the AI prepares the console. Every suggestion is shown for review before anything changes, and checked
        against the live schema.
      </p>
      <ul>
        <li>
          <strong>Connection doctor</strong> reads a connection&apos;s schema, finds joins the schema implies but never declared, and
          suggests readable labels for cryptic table names. Applying the findings saves virtual relationships and labels in Lizard&apos;s
          metadata; your database is untouched. Each suggested join is test-queried before it&apos;s offered; a check that runs longer than{" "}
          <code>LIZARD_LLM_DOCTOR_PROBE_TIMEOUT</code> (15 seconds by default, 30 at most) is marked unchecked rather than holding up the
          rest, so one un-indexed collection can&apos;t stall the doctor.
        </li>
        <li>
          <strong>Generate a dashboard</strong> from a description. The AI plans the panels, runs every query, sends any query that fails
          back with its real error to be fixed, and sets the date range the dashboard opens on. A single broken panel can be repaired the
          same way.
        </li>
        <li>
          <strong>Index doctor</strong>, in a dashboard&apos;s settings, suggests indexes that would speed up its panels. Panels are batched
          so dashboards with thousands of them still work, and every suggestion is re-checked against existing indexes: covered ones are
          dropped and overlapping ones merged. You get one SQL script to copy; a user with write access can click <strong>Apply</strong>,
          which runs each <code>CREATE INDEX</code> through the write role with per-index results. It is the only time Lizard changes a
          database&apos;s schema, and only on that explicit click.
        </li>
      </ul>

      <h2>Dashboards</h2>
      <p>
        A query worth keeping is worth reading. Saving a result produces a dashboard — a page of blocks, where a block is one query plus how
        to display it. Saved queries as a separate concept are gone; every saved result is a dashboard now, down to a single block.
      </p>
      <p>
        The <Link href="/docs/dashboards">Dashboards</Link> section covers views, <Link href="/docs/dashboards/variables">filters</Link>,{" "}
        <Link href="/docs/dashboards/templates">query templates</Link> and <Link href="/docs/dashboards/permissions">permissions</Link> in
        full.
      </p>
      <ul>
        <li>
          <strong>Four views over the same query</strong> — table, chart, kanban, and gallery. Switching view never means rewriting the
          query. Kanban and gallery let you pick which column is the row&apos;s identity and which is its title, since an arbitrary{" "}
          <code>SELECT</code> has no primary key to assume one from.
        </li>
        <li>
          <strong>Each block can target a different database</strong>, or a federated query spanning several.
        </li>
        <li>
          <strong>Variables</strong> — text, single- or multi-select, and date range. Multi-select has an optional <strong>All</strong> that
          means &quot;no filter&quot;, not &quot;every option expanded into an IN list&quot;. Values live in the URL, so a filtered
          dashboard is a link you can send someone.
        </li>
        <li>
          <strong>Optional SQL blocks</strong> — wrap a clause in <code>[[ ... ]]</code> and it&apos;s dropped from the query whenever the
          variable inside it is empty, instead of every dashboard hand-rolling its own conditional <code>WHERE</code>-clause
          string-building.
        </li>
        <li>
          <strong>An optional date range</strong>, enabled per dashboard rather than forced on every one, wired to the same whole-day
          semantics as table filters.
        </li>
        <li>
          <strong>Tags and server-side search</strong> in the dashboard library, so it stays navigable past a few dozen.
        </li>
        <li>
          <strong>Grid or solo layout</strong> — a resizable grid of panels, or one block filling the whole page, which is what a saved
          query or a kanban board actually is. Adding a second panel promotes a solo page to a grid automatically.
        </li>
        <li>
          <strong>Duplicate as save-as</strong>, and a full-screen panel editor — describe the panel in English or write the SQL directly —
          for when a dialog isn&apos;t enough room.
        </li>
        <li>
          <strong>Import/export as JSON</strong> — a dashboard&apos;s full definition (panels, variables, layout) is one portable document
          you can version, diff, or hand to someone else&apos;s Lizard, and the library can create a new dashboard straight from an imported
          file.
        </li>
        <li>
          <strong>Panel edits are a draft until you hit Save.</strong> Adding, editing, moving, or deleting a panel only touches local state
          — nothing is written until Save commits the whole batch in one go and snapshots a restorable version (capped at 100 per
          dashboard). Leaving with unsaved changes asks first.
        </li>
      </ul>

      <h2>Built for a fleet</h2>
      <p>
        The design assumption is a database per microservice, thousands of them. That rules out anything that walks the fleet, so every
        list, cache, fan-out, and pool has a ceiling.
      </p>
      <table>
        <thead>
          <tr>
            <th>Bound</th>
            <th>Why it exists</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Introspection requires an explicit connection scope</td>
            <td>
              There is no &quot;whole fleet catalog&quot; call to accidentally make — asking for one with an empty scope is an error, not a
              full sweep.
            </td>
          </tr>
          <tr>
            <td>
              Global search is scoped by <code>connection/table</code>
            </td>
            <td>Search splits the scope you typed and fans out only to that, instead of querying every database.</td>
          </tr>
          <tr>
            <td>1,000-row cap on every result</td>
            <td>
              Applies to hand-written, AI-generated, and federated queries alike, with the truncation surfaced in the UI rather than hidden.
            </td>
          </tr>
          <tr>
            <td>30s read statement timeout, 45s federated</td>
            <td>Enforced by the database itself, not just the client, so a runaway query dies server-side.</td>
          </tr>
          <tr>
            <td>8 connections introspected at once, 20s each</td>
            <td>
              An unbounded fan-out across a thousand hosts is a thundering herd; a slow database is reported as one failed entry while the
              rest proceed.
            </td>
          </tr>
          <tr>
            <td>Catalog cache bounded by column count (~400k)</td>
            <td>
              Counting columns rather than connections holds up across very different fleet shapes — a hundred huge schemas and ten thousand
              tiny ones settle at a similar footprint.
            </td>
          </tr>
          <tr>
            <td>Connection pools expire after 10 idle minutes</td>
            <td>
              Browsing five hundred databases used to leave five hundred live pools behind forever. Idle ones are now closed and forgotten,
              swept on access.
            </td>
          </tr>
          <tr>
            <td>Connection lists page at 20 (100 max)</td>
            <td>An endpoint that fills a dropdown has no business returning thousands of rows; the pickers search instead of scrolling.</td>
          </tr>
        </tbody>
      </table>

      <h2>Your workspace is remembered</h2>
      <p>
        Lizard saves how you work to its own metadata database as you go, not to the browser, so it follows you to any device and is still
        there months or years later.
      </p>
      <ul>
        <li>
          <strong>Layout</strong>: whether the sidebar is open, the connection you were last in, pinned dashboards and views, and which
          sections are expanded.
        </li>
        <li>
          <strong>Tables</strong>: column widths, hidden columns, the view type, kanban grouping and the calendar&apos;s date field, per
          table and per person.
        </li>
        <li>
          <strong>Work in progress</strong>: SQL or search mode in Explore, AI scope per connection, and dashboard library filters. Filters,
          sort and dashboard variables live in the URL, so a link reopens the exact same view.
        </li>
      </ul>

      <h2>Backup and restore</h2>
      <p>
        Admins can download Lizard&apos;s own state from Settings → Backup as a single compressed file: every metadata table, including
        connections, users, teams, dashboards, views and the audit log. Sign-in sessions are left out. Restoring replaces everything with
        the contents of a backup, after a confirmation. Your databases aren&apos;t part of it and aren&apos;t touched.
      </p>
      <p>
        Stored database passwords stay encrypted inside the backup, so restore it on a Lizard running with the same{" "}
        <code>LIZARD_ENCRYPTION_KEY</code>. A separate cleanup page resets selected preferences and views without affecting connections or
        data.
      </p>
      <p>
        Backup is off by default, because a backup holds password hashes and encrypted credentials. Turn it on by adding it to the list of
        optional features: <code>LIZARD_FEATURES=import,export,backup</code>. Leaving out <code>import</code> or <code>export</code> turns
        those off, and <code>none</code> turns all three off.
      </p>

      <h2>Access control and audit</h2>
      <ul>
        <li>Admin, editor, and viewer roles, plus per-connection read/write grants.</li>
        <li>
          <strong>Teams</strong> — grant a connection to a team once instead of person by person; members inherit whatever the team can read
          or write. A team has its own managers, who can staff its roster and adjust its grants without needing admin rights.
        </li>
        <li>
          <strong>Dashboard sharing is one exclusive choice</strong> — private, specific teams (the default: all of the creator&apos;s
          teams), or everyone signed in. Everyone who can see a dashboard sees every panel, whatever connections they can read; panels run
          on the server from their saved query. The owner, admins and managers of the dashboard&apos;s teams can edit it, changing a
          panel&apos;s query still needs access to its connections, and admins can hand a dashboard to a new owner.
        </li>
        <li>An audit log of every query and every write, with tiered, configurable retention.</li>
        <li>
          Every statement — CRUD, AI, chart, or dashboard — passes the same SQL Guard: one parsed <code>SELECT</code>, an enforced limit, a
          timeout, and a read-only transaction. See the <Link href="/docs/security">security model</Link> for the details.
        </li>
      </ul>
    </Prose>
  );
}
