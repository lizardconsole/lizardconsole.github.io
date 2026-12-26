import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://lizardconsole.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/docs",
    "/docs/features",
    "/docs/quickstart",
    "/docs/agent-skills",
    "/docs/installation/docker",
    "/docs/installation/docker-compose",
    "/docs/installation/metadata",
    "/docs/installation/duckdb",
    "/docs/integrations",
    "/docs/integrations/databases",
    "/docs/integrations/llm",
    "/docs/integrations/sso",
    "/docs/integrations/storage",
    "/docs/integrations/file-storage",
    "/docs/integrations/cache",
    "/docs/configuration",
    "/docs/architecture",
    "/docs/security",
    "/docs/roadmap",
    "/docs/faq",
    "/docs/license",
    "/docs/dashboards",
    "/docs/dashboards/variables",
    "/docs/dashboards/templates",
    "/docs/dashboards/permissions",
    "/docs/credits"
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date()
  }));
}
