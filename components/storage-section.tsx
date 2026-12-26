import Link from "next/link";
import { ArrowRight, Cloud, Database, FolderTree } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeader } from "./section-header";
import { DUCKDB } from "@/lib/site";

interface RegisteredStorage {
  name: string;
  provider: string;
  location: string;
}

interface LakeTable {
  name: string;
  format: string;
}

interface Point {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const storages: RegisteredStorage[] = [
  { name: "lake", provider: "Amazon S3", location: "s3://acme-lake/" },
  { name: "warehouse", provider: "Azure Blob", location: "az://analytics/" },
  { name: "exports", provider: "Google Cloud", location: "gs://partner-exports/" }
];

const tables: LakeTable[] = [
  { name: "main.customers", format: "Delta" },
  { name: "sales.orders", format: "Delta" },
  { name: "sales.refunds", format: "Delta" },
  { name: "archive.refunds", format: "Delta" }
];

const formats = ["Delta Lake", "Apache Iceberg", "Parquet", "CSV · TSV", "JSON", "Excel", "SQLite", "DuckDB", "GeoJSON"];

const points: Point[] = [
  {
    icon: Cloud,
    title: "Register a storage once",
    desc: "S3 or any S3-compatible store, Google Cloud Storage, Azure Blob or a local folder, managed in Settings right next to Connections. Credentials are encrypted at rest."
  },
  {
    icon: Database,
    title: "Full Delta Lake support",
    desc: "Each folder with a _delta_log becomes a table, read at its current version through DuckDB’s delta extension. Apache Iceberg works the same way."
  },
  {
    icon: FolderTree,
    title: "Warehouse layouts understood",
    desc: "Choose a layout: Flat for one folder, Recursive for every depth, or Hive, where parent folders become schemas the way Spark and Hive lay out a warehouse."
  }
];

export function StorageSection() {
  return (
    <section id="storage" className="border-t border-border-primary bg-bg-secondary py-24 sm:py-32">
      <div className="container mx-auto grid grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeader eyebrow="Delta Lake and lakehouse" title="Your Delta Lake, queried in place">
            {`Point Lizard at a bucket and read Delta Lake tables, Parquet exports, Excel workbooks and anything else ${DUCKDB} understands, right where they live. Browse it, ask about it, chart it, and join it against your live databases.`}
          </SectionHeader>

          <dl className="mt-10 space-y-6">
            {points.map((point) => (
              <div key={point.title} className="flex gap-4">
                <span className="icon-tile">
                  <point.icon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-sm font-medium text-text-primary">{point.title}</dt>
                  <dd className="mt-1 text-sm leading-6 text-text-secondary">{point.desc}</dd>
                </div>
              </div>
            ))}
          </dl>

          <ul className="mt-8 flex flex-wrap gap-2">
            {formats.map((format) => (
              <li
                key={format}
                className="rounded-md bg-surface px-2.5 py-1 text-[12px] text-text-secondary shadow-(--shadow-btn-secondary)"
              >
                {format}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/docs/integrations/storage"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary hover:text-text-secondary transition-colors"
            >
              Connect a storage
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/docs/integrations/file-storage" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
              Or upload files from the browser
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-1 border-b border-border-primary px-3 py-2">
              <span className="rounded-md px-2.5 py-1 text-[13px] text-text-secondary">Connections</span>
              <span className="rounded-md bg-bg-tertiary px-2.5 py-1 text-[13px] text-text-primary">Storage</span>
              <span className="ml-auto text-[12px] text-text-muted">Settings</span>
            </div>
            <ul className="divide-y divide-border-primary">
              {storages.map((storage) => (
                <li key={storage.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] text-text-primary">{storage.name}</p>
                    <p className="truncate font-mono text-[12px] text-text-muted">{storage.location}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-secondary">{storage.provider}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-border-primary bg-bg-secondary px-4 py-2.5">
              <p className="truncate font-mono text-[12px] text-text-primary">delta://lake/?layout=hive</p>
            </div>
            <ul className="grid grid-cols-2 gap-px bg-border-primary">
              {tables.map((table) => (
                <li key={table.name} className="flex items-center justify-between gap-2 bg-surface px-4 py-2">
                  <span className="truncate font-mono text-[12px] text-text-primary">{table.name}</span>
                  <span className="shrink-0 text-[11px] text-accent">{table.format}</span>
                </li>
              ))}
            </ul>
            <pre className="overflow-x-auto border-t border-border-primary bg-bg-secondary p-4 font-mono text-[12px] leading-5 text-text-secondary">
              <code>
                <span className="text-text-primary">select</span> c.country, sum(o.total){"\n"}
                <span className="text-text-primary">from</span> lake.sales.orders o{"\n"}
                <span className="text-text-primary">join</span> users_service.public.customers c{"\n"}
                {"  "}
                <span className="text-text-primary">on</span> c.id = o.customer_id{"\n"}
                <span className="text-text-primary">group by</span> 1
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
