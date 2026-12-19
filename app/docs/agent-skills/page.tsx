import type { Metadata } from "next";
import { Prose } from "@/components/prose";
import { Code } from "@/components/code";

export const metadata: Metadata = {
  title: "Agent skills",
  description: "Install Lizard's agent skills in Claude Code, claude.ai or any agent that reads skills: setup, dashboards and modeling."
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
