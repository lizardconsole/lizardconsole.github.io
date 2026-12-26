import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Variables and filters",
  description:
    "Add filters to Lizard dashboards: text, number, select, multiselect, autocomplete and date range variables, and the built-in date range."
};

export default function DashboardVariablesPage() {
  return (
    <Prose>
      <h1>Variables and filters</h1>
      <p>
        Variables are the filters at the top of a dashboard. Panels use them in their queries, and their values are kept in the URL, so a
        shared link opens exactly the same view.
      </p>

      <h2>Types</h2>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Use for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Text</td>
            <td>Free text, such as a search term</td>
          </tr>
          <tr>
            <td>Number</td>
            <td>A limit or threshold</td>
          </tr>
          <tr>
            <td>Select</td>
            <td>One value from a short list, such as a status</td>
          </tr>
          <tr>
            <td>Multiselect</td>
            <td>Several values from a short list, such as regions</td>
          </tr>
          <tr>
            <td>Autocomplete</td>
            <td>One value from a long list, such as customers, searched as you type</td>
          </tr>
          <tr>
            <td>Date range</td>
            <td>A second period, when the built-in range isn’t enough</td>
          </tr>
        </tbody>
      </table>
      <p>
        Select and multiselect options come from a fixed list or from a query, such as <code>SELECT DISTINCT region FROM customers</code>.
      </p>

      <h2>Choosing filters</h2>
      <ul>
        <li>
          Add a filter for each <strong>indexed column</strong> and each <strong>enum or status column</strong> your panels query. Filters
          on indexed columns keep large tables fast.
        </li>
        <li>
          Use <strong>select</strong> or <strong>multiselect</strong> for short lists, and <strong>autocomplete</strong> for anything long.
          An autocomplete searches as the viewer types instead of loading every option.
        </li>
        <li>
          Wire each filter into every panel that reads its column, inside an optional block so that leaving it empty means “no filter”.
        </li>
      </ul>

      <h3>Autocomplete</h3>
      <p>
        An autocomplete’s query receives the typed text as <code>_q</code> and returns a value column and a label column. Lizard shows up to
        its limit of matches, at most 200.
      </p>
      <Code>{`SELECT id, name
FROM customers
WHERE name LIKE \${_q | append: '%' | quote}
ORDER BY name`}</Code>
      <p>
        Match from the start of the value, with <code>%</code> only at the end. A pattern that starts with <code>%</code> can’t use an
        index, so every keystroke would scan the whole table.
      </p>

      <h2>The built-in date range</h2>
      <p>
        Turn on the date range in a dashboard’s settings and every panel can use it through <code>_from</code>, <code>_to</code> and{" "}
        <code>_interval</code>. A date without a time covers the whole day, in the viewer’s timezone. The range a dashboard opens on can be
        relative:
      </p>
      <table>
        <thead>
          <tr>
            <th>Value</th>
            <th>Means</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>now-30d</code> to <code>now</code>
            </td>
            <td>
              The last 30 days (also <code>m</code>, <code>h</code>, <code>w</code>, <code>M</code>, <code>y</code>)
            </td>
          </tr>
          <tr>
            <td>
              <code>now/d</code> to <code>now</code>
            </td>
            <td>Today</td>
          </tr>
          <tr>
            <td>
              <code>now/y</code> to <code>now</code>
            </td>
            <td>This year</td>
          </tr>
          <tr>
            <td>
              <code>now-1y/y</code> to <code>now-1y/y</code>
            </td>
            <td>Last year</td>
          </tr>
        </tbody>
      </table>

      <h2>Empty filters</h2>
      <p>
        A filter with no value is left out of the query when its condition sits in an optional block. If a panel uses an empty variable
        outside a block, it asks the viewer to choose a value first. How to write both is on{" "}
        <Link href="/docs/dashboards/templates">Query templates</Link>.
      </p>
    </Prose>
  );
}
