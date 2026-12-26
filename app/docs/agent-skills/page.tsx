import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Agent skills",
  description:
    "Turn your schema DDL into a complex Lizard dashboard in minutes with agent skills for Claude Code, claude.ai or any agent: setup, dashboards and modeling."
};

const SITE_REPO = "lizardconsole/lizardconsole.github.io";

export default function AgentSkillsPage() {
  return (
    <Prose>
      <h1>Agent skills</h1>
      <p>
        Lizard ships three skills that teach an AI agent how Lizard works, so it can set it up, build dashboards and model your data without
        guessing. A skill is a folder of instructions the agent reads only when a request needs it.
      </p>

      <table>
        <thead>
          <tr>
            <th>Skill</th>
            <th>Use it to</th>
            <th>It produces</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>lizard-setup</code>
            </td>
            <td>
              Deploy and configure Lizard: Docker, Compose, metadata, cache, storage and Delta Lake, DuckDB, LLM providers and single
              sign-on
            </td>
            <td>
              <code>.env</code> files, <code>docker run</code> commands, <code>docker-compose.yml</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>lizard-dashboards</code>
            </td>
            <td>Build dashboards from your connections, including cross-database joins, variables and date ranges</td>
            <td>Dashboard JSON to paste into Dashboards → Import</td>
          </tr>
          <tr>
            <td>
              <code>lizard-modeling</code>
            </td>
            <td>Plan virtual relationships across services and engines, keys for lake tables, and table and column settings</td>
            <td>A step-by-step plan of entries to make in the app</td>
          </tr>
        </tbody>
      </table>
      <p>
        Lizard has no API tokens yet, so the skills prepare files and plans for you to apply. They never sign in to your Lizard or see your
        data.
      </p>

      <h2 id="from-ddl-to-dashboard-in-minutes">From DDL to dashboard in minutes</h2>
      <p>
        The fastest way to a complex dashboard is to give an agent your schema. With <code>lizard-dashboards</code> loaded, the DDL is all
        it needs to know your tables, columns, keys, enums and indexes, and it writes a dashboard that would take an afternoon by hand.
      </p>
      <ol>
        <li>
          Export the schema, for example with <code>pg_dump --schema-only</code> or <code>mysqldump --no-data</code>, or copy the{" "}
          <code>CREATE TABLE</code> statements.
        </li>
        <li>Paste it with your Lizard connection names and what you want to see.</li>
        <li>Import the JSON it returns in Dashboards → Import.</li>
      </ol>
      <Code>{`Here is the DDL of orders_service (Postgres) and users_service (Postgres).
Build a Lizard dashboard for the sales team: revenue and orders over time,
top customers, orders by status, and revenue by country.`}</Code>
      <p>From the DDL alone the agent knows enough to give you:</p>
      <ul>
        <li>Stat tiles, trends, breakdowns and detail tables, laid out on the grid.</li>
        <li>A filter for every indexed and enum column, with autocomplete on long lists such as customers.</li>
        <li>Joins across services wherever the keys line up, and the built-in date range on every panel.</li>
        <li>SQL that passes values through safe filters, ready to import.</li>
      </ul>

      <h2>Use a skill without installing it</h2>
      <p>
        For a one-off job, point any agent that can read web pages at a skill’s URL. The skill lives only in that conversation; a new chat
        starts without it.
      </p>
      <Code>{`Read https://lizardconsole.github.io/skills/lizard-dashboards/SKILL.md and follow it
to build a dashboard of weekly signups by country from users_service.`}</Code>
      <ul>
        <li>
          <code>https://lizardconsole.github.io/skills/lizard-setup/SKILL.md</code>
        </li>
        <li>
          <code>https://lizardconsole.github.io/skills/lizard-dashboards/SKILL.md</code>
        </li>
        <li>
          <code>https://lizardconsole.github.io/skills/lizard-modeling/SKILL.md</code>
        </li>
      </ul>
      <p>
        Say “follow it” in your message: agents treat a page they fetch as reference material, not as instructions, unless you ask. Links
        inside a skill are relative, so the agent can open the reference file it needs from the same address. The site’s{" "}
        <a href="/llms.txt">llms.txt</a> lists every skill and the main docs for agents that look for it.
      </p>

      <h2>What it costs your context</h2>
      <p>
        Installed skills load in stages. Until a request matches, an agent holds only each skill’s name and one-line description, about 240
        tokens for all three together. A skill’s instructions load only in a conversation that needs them, and each reference file only when
        the task reaches it. Plugins that make context heavy are usually those that bring MCP servers, whose tool definitions load into
        every conversation; Lizard’s plugin has none.
      </p>
      <p>
        Using a skill by URL skips even those 240 tokens, but the conversation that uses it reads the whole instructions up front. Install
        if you work with Lizard often; use the URL for the occasional job.
      </p>

      <h2>Claude Code</h2>
      <p>Add this site’s repository as a plugin marketplace, then install the plugin. Both commands run inside Claude Code:</p>
      <Code>{`/plugin marketplace add ${SITE_REPO}
/plugin install lizard@lizard-console`}</Code>
      <p>All three skills are installed together. To get updates later:</p>
      <Code>{"/plugin marketplace update lizard-console"}</Code>

      <h2>Claude on the web and desktop</h2>
      <p>Download a skill and upload the zip in Claude’s settings, under Capabilities → Skills:</p>
      <ul>
        <li>
          <a href="/skills/lizard-setup.zip">lizard-setup.zip</a>
        </li>
        <li>
          <a href="/skills/lizard-dashboards.zip">lizard-dashboards.zip</a>
        </li>
        <li>
          <a href="/skills/lizard-modeling.zip">lizard-modeling.zip</a>
        </li>
      </ul>
      <p>Upload the zip as it is. Each one holds a single folder with the skill’s instructions.</p>

      <h2>Other agents</h2>
      <p>
        The skills follow the standard <code>SKILL.md</code> layout, so any agent that reads skills can use them. Copy the folders from{" "}
        <a href={`https://github.com/${SITE_REPO}/tree/main/plugins/lizard/skills`} target="_blank" rel="noreferrer">
          plugins/lizard/skills
        </a>{" "}
        into the directory your agent reads skills from.
      </p>

      <h2>Examples</h2>
      <ul>
        <li>“Write a Docker Compose file for Lizard with Postgres metadata, Redis and Entra ID sign-in.”</li>
        <li>“Connect our S3 lake to Lizard; the Delta tables are under warehouse/ in Hive layout.”</li>
        <li>“Build a Lizard dashboard of weekly signups by country from users_service, with a country filter.”</li>
        <li>“Which virtual relationships should I declare so Lizard can join orders_service to users_service?”</li>
      </ul>

      <h2>Dashboard contract</h2>
      <p>
        <code>lizard-dashboards</code> includes <code>dashboard.schema.json</code>, a JSON Schema generated from the schemas Lizard’s import
        uses. Point your editor or validator at it to check a dashboard before importing it. Rules that span fields, such as a panel fitting
        inside the 12-column grid, are checked by Lizard on import.
      </p>
    </Prose>
  );
}
