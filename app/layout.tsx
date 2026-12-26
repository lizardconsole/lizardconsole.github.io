import type { Metadata, Viewport } from "next";
import { SerwistProvider } from "@serwist/turbopack/react";
import NextTopLoader from "nextjs-toploader";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import { DUCKDB } from "@/lib/site";

const siteUrl = "https://lizardconsole.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lizard Console — one console for every database you run",
    template: "%s · Lizard Console"
  },
  description: `Point Lizard Console at your Postgres, MySQL and MongoDB databases and your Delta Lake, and get an auto-generated CRUD UI, natural-language querying, and prompt-driven charts across the fleet, with cross-database joins powered by ${DUCKDB} — 100% self-hosted, zero schema pollution.`,
  applicationName: "Lizard Console",
  keywords: [
    "Lizard Console",
    "database admin console",
    "self-hosted admin panel",
    "Postgres admin UI",
    "MySQL admin UI",
    "MongoDB admin UI",
    "AI SQL assistant",
    "natural language database query",
    "self-hosted data console",
    "multi-database console",
    "DuckDB",
    DUCKDB,
    "DuckDB federated query",
    "cross-database SQL",
    "query CSV and Parquet with SQL",
    "Delta Lake",
    "Delta Lake UI",
    "Delta Lake browser",
    "Delta Lake dashboard",
    "query Delta Lake with SQL",
    "Delta Lake on S3",
    "DuckDB Delta Lake",
    "Apache Iceberg",
    "lakehouse console",
    "query Excel with SQL",
    "XLSX dashboard",
    "query files in S3",
    "Google Cloud Storage",
    "Azure Blob Storage",
    "Parquet viewer"
  ],
  authors: [{ name: "Lizard Console", url: "https://github.com/lizardconsole/lizard" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Lizard Console",
    title: "Lizard Console — one console for every database you run",
    description:
      "Auto-generated CRUD UI, natural-language querying, and dashboards across your Postgres, MySQL and MongoDB fleet and your Delta Lake. 100% self-hosted."
  },
  verification: {
    google: "v-4ogWRbsHeReZuqSLqwLtFWgIMoKNGUMmsiBlCvl-Q"
  },
  twitter: {
    card: "summary_large_image",
    title: "Lizard Console — one console for every database you run",
    description:
      "Auto-generated CRUD UI, natural-language querying, and dashboards across your Postgres, MySQL and MongoDB fleet and your Delta Lake. 100% self-hosted."
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" }
  ]
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.add(theme);
  } catch (e) {}
})();
`;

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-bg-primary text-text-primary font-sans antialiased overflow-x-clip" suppressHydrationWarning>
        <GoogleTagManager gtmId="GTM-5PPP23VL" />
        <NextTopLoader color="var(--accent)" height={2} showSpinner={false} shadow={false} />

        <SerwistProvider swUrl="/sw.js" disable={process.env.NODE_ENV === "development"}>
          {children}
        </SerwistProvider>
      </body>
    </html>
  );
}
