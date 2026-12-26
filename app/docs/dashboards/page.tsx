import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Dashboards",
  description: "Dashboards in Lizard Console: panels, views, layout, versions, sharing, import and export, and AI generation."
};

export default function DashboardsPage() {
  return (
    <Prose>
      <h1>Dashboards</h1>
      <p>
        A dashboard is a page of <strong>panels</strong>. Each panel is one query plus a way to read its result: a chart, a table, a kanban
        board and more. A panel reads one connection, or several at once through DuckDB, so a single dashboard can put a Postgres service, a
        MySQL service and a Delta Lake table side by side.
      </p>

      <h2>Views</h2>
      <p>Switching a panel’s view never touches its query.</p>
      <table>
        <thead>
          <tr>
            <th>View</th>
            <th>For</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Chart</td>
            <td>
              Line, area, bar (stacked or horizontal), scatter, combo (bars and lines), pie, donut, funnel, heatmap, treemap, sankey, gauge
              and stat
            </td>
          </tr>
          <tr>
            <td>Table</td>
            <td>Rows and columns, with a chosen column order</td>
          </tr>
          <tr>
            <td>Pivot</td>
            <td>Rows against columns with a sum, count, average, minimum or maximum</td>
          </tr>
          <tr>
            <td>Kanban</td>
            <td>Cards grouped by a status or other column</td>
          </tr>
          <tr>
            <td>Gallery</td>
            <td>Cards with an image and chosen fields</td>
          </tr>
          <tr>
            <td>Record</td>
            <td>A single row, laid out as a record</td>
          </tr>
          <tr>
            <td>Document</td>
            <td>Rows as JSON documents, useful for MongoDB</td>
          </tr>
          <tr>
            <td>Flow</td>
            <td>A diagram of links from a source column to a target column, left to right or top to bottom</td>
          </tr>
          <tr>
            <td>HTML</td>
            <td>HTML rendered from a column</td>
          </tr>
        </tbody>
      </table>
      <p>A chart or table can link through to a record, so a click opens the matching row in its own table.</p>

      <h2>Layout</h2>
      <p>
        Panels sit on a 12-column grid. Collapsible <strong>row headers</strong> group the panels beneath them, so a long dashboard can fold
        away the parts you aren’t looking at. Which rows are folded is remembered for each viewer, so your layout doesn’t change anyone
        else’s.
      </p>

      <h2>Queries</h2>
      <ul>
        <li>A panel on one Postgres or MySQL connection runs that database’s own SQL.</li>
        <li>A panel on one MongoDB connection runs a MongoDB shell query, such as an aggregation pipeline.</li>
        <li>A panel on a file, Excel or Delta Lake connection, or on several connections, runs DuckDB SQL.</li>
      </ul>
      <p>
        Queries are templates: filters, the date range and built-in values are filled in safely before they run. See{" "}
        <Link href="/docs/dashboards/templates">Query templates</Link>.
      </p>

      <h2>Filters and the date range</h2>
      <p>
        Variables add filters at the top of a dashboard, and an optional date range drives every panel at once. Their values live in the
        URL, so a link opens the same view for anyone. See <Link href="/docs/dashboards/variables">Variables and filters</Link>.
      </p>

      <h2>Saving and versions</h2>
      <ul>
        <li>Edits are a draft until you save. Nothing changes for other viewers until then.</li>
        <li>Every save keeps a version, up to 100 per dashboard, and any version can be restored.</li>
        <li>Each panel can cache its result for up to an hour; an expired result is shown instantly while a fresh one loads.</li>
      </ul>

      <h2>Sharing</h2>
      <p>Dashboards can stay private or be shared with teams, and tags and search keep a large library navigable.</p>

      <h2>Building dashboards faster</h2>
      <ul>
        <li>
          <strong>Generate with AI</strong>: describe a dashboard and Lizard plans the panels, runs every query and fixes any that fail.
        </li>
        <li>
          <strong>Agent skills</strong>: give an AI agent your schema DDL and get a complete dashboard to import. See{" "}
          <Link href="/docs/agent-skills">Agent skills</Link>.
        </li>
        <li>
          <strong>Import and export</strong>: every dashboard is one JSON document, so you can version it, review it and move it between
          Lizard instances.
        </li>
        <li>
          <strong>Index doctor</strong>: suggests indexes that would speed up a slow dashboard’s panels.
        </li>
      </ul>
    </Prose>
  );
}
