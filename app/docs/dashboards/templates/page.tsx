import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Query templates",
  description:
    "Lizard dashboard queries are Liquid templates: safe quote and ident filters, built-in _from, _to, _now and _interval, optional [[ ]] blocks and Liquid tags."
};

const unsafe = `-- the viewer types:  x' OR '1'='1
WHERE customer = '\${customer}'        -- WHERE customer = 'x' OR '1'='1'   every customer's rows
WHERE customer = \${customer | quote}  -- WHERE customer = 'x'' OR ''1''=''1'   no match, as intended`;

const dynamicColumn = `SELECT \${metric | ident} AS value, count(*) AS rows
FROM orders
GROUP BY 1`;

const bucketing = `SELECT date_trunc(\${_interval | quote}, created_at) AS period, sum(total) AS revenue
FROM orders
WHERE created_at >= \${_from} AND created_at < \${_to}
GROUP BY 1
ORDER BY 1`;

const optional = `SELECT status, count(*) AS orders
FROM orders
WHERE created_at >= \${_from}
  [[ AND region IN (\${regions | quote}) ]]
  [[ AND customer_id = \${customer | quote} ]]
GROUP BY 1`;

const optionalRendered = `-- regions = EU, US   customer = (empty)
SELECT status, count(*) AS orders
FROM orders
WHERE created_at >= TIMESTAMP '2026-12-01 00:00:00'
  AND region IN ('EU', 'US')
GROUP BY 1`;

const optionalWhereTrue = `SELECT * FROM tickets
WHERE true
  [[ AND status = \${status | quote} ]]
  [[ AND assignee = \${assignee | quote} ]]`;

const optionalTogether = `[[ AND amount BETWEEN \${min | number} AND \${max | number} ]]`;

const optionalJoin = `SELECT o.id, o.total
FROM orders o
[[ JOIN users_service.public.customers c ON c.id = o.customer_id AND c.country = \${country | quote} ]]`;

const optionalIf = `{% if status %} AND status = \${status | quote} {% endif %}`;

const tags = `{% if granularity == "month" %}
SELECT date_trunc('month', created_at) AS period, count(*) AS orders FROM orders GROUP BY 1
{% else %}
SELECT created_at::date AS period, count(*) AS orders FROM orders GROUP BY 1
{% endif %}`;

const mongo = `db.orders.aggregate([
  { $match: { created_at: { $gte: \${_from}, $lte: \${_to} } [[, status: { $in: [\${statuses | quote}] } ]] } },
  { $group: { _id: "$status", orders: { $sum: 1 } } }
])`;

export default function QueryTemplatesPage() {
  return (
    <Prose>
      <h1>Query templates</h1>
      <p>
        Every dashboard query, in SQL or in MongoDB’s shell syntax, is a{" "}
        <a href="https://liquidjs.com" target="_blank" rel="noreferrer">
          Liquid
        </a>{" "}
        template, rendered by LiquidJS just before it runs. Lizard uses <code>{"${ … }"}</code> as the output tag, adds filters that know
        each database’s quoting rules, and provides built-in values such as the dashboard’s date range.
      </p>
      <p>
        Templates are strict: a misspelled variable or filter is an error, not a silently empty value. Pass every value through a filter
        such as <code>quote</code>; <a href="#safety">Safety</a> explains why.
      </p>

      <h2>Filters</h2>
      <table>
        <thead>
          <tr>
            <th>Filter</th>
            <th>Does</th>
            <th>Example</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>quote</code>
            </td>
            <td>A safely quoted value; a list becomes comma-separated values</td>
            <td>
              <code>{"region IN (${regions | quote})"}</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>ident</code>
            </td>
            <td>A safely quoted column or table name for the dialect</td>
            <td>
              <code>{"SELECT ${metric | ident}"}</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>int</code>, <code>number</code>
            </td>
            <td>Checks the value is a whole number or any number</td>
            <td>
              <code>{"LIMIT ${top | int}"}</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>noLike</code>
            </td>
            <td>
              Escapes <code>%</code> and <code>_</code> for <code>LIKE</code>
            </td>
            <td>
              <code>{"${code | noLike | append: '%' | quote}"}</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>noRegex</code>
            </td>
            <td>Escapes regular-expression characters</td>
            <td>
              <code>{"${term | noRegex | quote}"}</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>timestamp</code>
            </td>
            <td>Turns a date string into a timestamp literal</td>
            <td>
              <code>{"${period_from | timestamp}"}</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Liquid’s standard filters, such as <code>prepend</code>, <code>append</code>, <code>default</code> and <code>downcase</code>, work
        as well.
      </p>

      <h2>Built-in variables</h2>
      <p>
        Names starting with <code>_</code> are reserved for Lizard.
      </p>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>_from</code>, <code>_to</code>
            </td>
            <td>
              The start and end of the dashboard’s date range. They are dates and render as timestamp literals, so use them without quotes.
            </td>
          </tr>
          <tr>
            <td>
              <code>_now</code>
            </td>
            <td>The current time, rendered the same way</td>
          </tr>
          <tr>
            <td>
              <code>_interval</code>
            </td>
            <td>
              A bucket size that suits the range: <code>minute</code>, <code>hour</code>, <code>day</code>, <code>week</code>,{" "}
              <code>month</code> or <code>year</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>_q</code>
            </td>
            <td>The text typed into an autocomplete</td>
          </tr>
        </tbody>
      </table>
      <Code>{bucketing}</Code>

      <h2 id="dates">Dates</h2>
      <p>
        Templates work with real dates, not just text. <code>_from</code>, <code>_to</code> and <code>_now</code> are dates, and the{" "}
        <code>timestamp</code> filter turns a date string, such as a <code>period_from</code> variable, into one. When a date is written
        into a query, Lizard renders it as a timestamp literal for the panel’s dialect, so the same template works on every database:
      </p>
      <table>
        <thead>
          <tr>
            <th>Dialect</th>
            <th>
              <code>{"${_from}"}</code> becomes
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Postgres, DuckDB, MySQL</td>
            <td>
              <code>{"TIMESTAMP '2026-12-01T00:00:00'"}</code>
            </td>
          </tr>
          <tr>
            <td>MongoDB</td>
            <td>
              <code>{'ISODate("2026-12-01T00:00:00")'}</code>
            </td>
          </tr>
        </tbody>
      </table>
      <ul>
        <li>
          Write dates <strong>without quotes</strong>: <code>{"created_at >= ${_from}"}</code>. Quoting them yourself would put a timestamp
          literal inside a string.
        </li>
        <li>
          <code>{"${_from | quote}"}</code> gives a plain quoted string, <code>{"'2026-12-01T00:00:00'"}</code>, for a column that stores
          dates as text.
        </li>
        <li>
          <code>{"${period_from | timestamp}"}</code> renders a date string as a timestamp literal, like the built-ins.
        </li>
        <li>
          Liquid’s standard <code>date</code> filter formats a date, for example <code>{"${_now | date: '%Y-%m-%d' | quote}"}</code> for
          today’s date as text.
        </li>
      </ul>

      <h2>Dynamic columns</h2>
      <p>
        A select variable can choose which column a panel shows. <code>ident</code> quotes the name the way the database expects, double
        quotes in Postgres and DuckDB, backticks in MySQL:
      </p>
      <Code>{dynamicColumn}</Code>

      <h2 id="optional-blocks">Optional blocks</h2>
      <p>
        Every filter is optional: clearing it is how a viewer says “no filter”. <code>[[ … ]]</code> marks the part of a query that only
        makes sense when its filter is set.
      </p>
      <Code>{optional}</Code>
      <p>With two regions chosen and no customer, Lizard runs:</p>
      <Code>{optionalRendered}</Code>

      <h3>The rule</h3>
      <ul>
        <li>
          A block is <strong>kept</strong> when every variable inside it has a value, and <strong>removed</strong>, brackets and all, when
          any of them is empty.
        </li>
        <li>
          Behind the scenes a block becomes a Liquid condition: <code>{"[[ AND status = ${status | quote} ]]"}</code> is the same as{" "}
          <code>{"{% if status %} AND status = ${status | quote} {% endif %}"}</code>. You can write the <code>{"{% if %}"}</code> form
          directly whenever you need more control.
        </li>
        <li>
          Built-in variables count too: a block that uses <code>_from</code> is removed when the dashboard has no date range.
        </li>
      </ul>

      <h3>What counts as empty</h3>
      <table>
        <thead>
          <tr>
            <th>Variable</th>
            <th>Empty when</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Text, select, autocomplete</td>
            <td>No value is chosen or typed</td>
          </tr>
          <tr>
            <td>Multiselect</td>
            <td>Nothing is selected</td>
          </tr>
          <tr>
            <td>Number</td>
            <td>The value isn’t a number</td>
          </tr>
          <tr>
            <td>Date range</td>
            <td>Neither end is set</td>
          </tr>
        </tbody>
      </table>
      <p>
        Because empty always means “not set”, every option in a static list needs a value; an option with an empty value would switch the
        filter off.
      </p>

      <h3>Patterns</h3>
      <p>
        <strong>Start from a condition that is always true</strong>, so every filter can begin with <code>AND</code> whichever ones are set:
      </p>
      <Code>{optionalWhereTrue}</Code>
      <p>
        <strong>One filter per block.</strong> Variables in the same block are all-or-nothing, so separate blocks keep filters independent.
        Put several variables in one block only when they belong together, like the two ends of a range:
      </p>
      <Code>{optionalTogether}</Code>
      <p>
        <strong>Blocks can hold any part of a query</strong>, not only conditions. A join that only matters when a filter is set can sit in
        a block too:
      </p>
      <Code>{optionalJoin}</Code>
      <p>
        <strong>In MongoDB</strong>, put the comma inside the block so the object stays valid when the block is removed; see the MongoDB
        example below.
      </p>

      <h3>Outside a block</h3>
      <p>
        A variable used outside any block is required. While it is empty, the panel doesn’t run and asks the viewer to choose a value first,
        showing “Select … first”. Use this for filters a panel can’t do without, such as the customer on a customer-detail panel.
      </p>

      <h3>Edge cases</h3>
      <ul>
        <li>
          <code>[[</code> and <code>]]</code> inside quoted strings and SQL comments are ignored, so a value like{" "}
          <code>{"'[[draft]]'"}</code> is safe.
        </li>
        <li>Brackets with no variable inside, such as an array literal, are left exactly as written.</li>
        <li>
          Lizard treats a backslash as an ordinary character when it looks for blocks. A string with a backslash-escaped quote, such as
          MySQL’s <code>{"'it\\'s'"}</code>, before or inside a block can hide the block. Write the quote doubled (<code>{"'it''s'"}</code>)
          or use <code>{"{% if %}"}</code> instead.
        </li>
      </ul>
      <Code>{optionalIf}</Code>

      <h2>Liquid tags</h2>
      <p>
        For more than a filter can do, use Liquid tags such as <code>{"{% if %}"}</code>, <code>{"{% unless %}"}</code> and{" "}
        <code>{"{% case %}"}</code>:
      </p>
      <Code>{tags}</Code>
      <p>
        Avoid naming variables after Liquid’s own words, such as <code>empty</code>, <code>blank</code> or <code>nil</code>.
      </p>

      <h2>MongoDB</h2>
      <p>
        The same filters and built-ins work in MongoDB queries: <code>quote</code> produces JSON strings, and <code>_from</code> and{" "}
        <code>_to</code> render as <code>ISODate(…)</code>. In an optional block, put the comma inside the block so the object stays valid
        when it is left out.
      </p>
      <Code>{mongo}</Code>

      <h2 id="safety">Safety</h2>
      <p>
        Dashboard queries always run <strong>read-only</strong>: a single <code>SELECT</code> (or a read-only MongoDB query), checked by
        Lizard’s query guard and run with the connection’s read credentials in a read-only transaction. A filter value can never change or
        delete data.
      </p>
      <p>
        It can still change what a query <em>reads</em>. <code>{"${customer}"}</code> on its own pastes the value in as raw text, so a value
        that closes the quote can widen the filter and show rows the panel was meant to hide. A filter escapes the value for the dialect in
        use:
      </p>
      <Code>{unsafe}</Code>

      <p>
        Templates are built on{" "}
        <a href="https://liquidjs.com" target="_blank" rel="noreferrer">
          LiquidJS
        </a>
        ; its documentation covers every tag and standard filter. See also <Link href="/docs/credits">Credits</Link>.
      </p>
    </Prose>
  );
}
