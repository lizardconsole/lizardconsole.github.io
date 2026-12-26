import type { Metadata } from "next";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Credits",
  description: "The open-source projects that play a major part in Lizard Console, including DuckDB and LiquidJS."
};

interface Credit {
  name: string;
  url: string;
  role: string;
}

const credits: Credit[] = [
  {
    name: "DuckDB",
    url: "https://duckdb.org",
    role: "The engine behind cross-database and cross-engine joins, SQL over MongoDB, and reading Delta Lake, Iceberg, Parquet, CSV and Excel in place."
  },
  {
    name: "LiquidJS",
    url: "https://liquidjs.com",
    role: "Renders every dashboard query as a template, with Lizard’s safe filters and built-in variables."
  },
  { name: "Apache ECharts", url: "https://echarts.apache.org", role: "Draws every chart, from stat tiles to sankey diagrams." },
  { name: "Kysely", url: "https://kysely.dev", role: "Builds Lizard’s SQL safely and runs the metadata database’s migrations." },
  { name: "Next.js and React", url: "https://nextjs.org", role: "The framework the whole console is built on." },
  {
    name: "Vercel AI SDK",
    url: "https://ai-sdk.dev",
    role: "Connects Lizard’s AI features to Anthropic, OpenAI, Google and DeepSeek models."
  },
  { name: "React Flow and Dagre", url: "https://reactflow.dev", role: "Lay out relationship graphs and flow diagrams." },
  { name: "CodeMirror", url: "https://codemirror.net", role: "The SQL and JSON editors." },
  { name: "TanStack Table and Query", url: "https://tanstack.com", role: "The data grid and how the console loads data." }
];

export default function CreditsPage() {
  return (
    <Prose>
      <h1>Credits</h1>
      <p>
        Lizard stands on the work of many open-source projects. These play a major part in what you see and use, and we’re grateful to
        everyone who builds and maintains them.
      </p>
      <ul>
        {credits.map((credit) => (
          <li key={credit.name}>
            <a href={credit.url} target="_blank" rel="noreferrer">
              {credit.name}
            </a>
            : {credit.role}
          </li>
        ))}
      </ul>
      <p>Each project is used under its own licence. Lizard itself is released under the Apache License 2.0.</p>
    </Prose>
  );
}
