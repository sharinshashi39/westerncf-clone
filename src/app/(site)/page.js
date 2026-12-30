import { renderLegacySections } from "@/lib/renderLegacy";

const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");

export const dynamic = "force-dynamic";

async function getPage(slug) {
  const res = await fetch(`${BACKEND_URL}/api/site/page/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to load page "${slug}": ${res.status}`);
  return res.json();
}

export async function generateMetadata() {
  const doc = await getPage("index");
  return {
    title: (doc.seo && doc.seo.title) || doc.title || "Western Consulting Firm",
    description: (doc.seo && doc.seo.description) || "",
  };
}

export default async function HomePage() {
  const doc = await getPage("index");
  // Render only <main> content; SiteShell (in (site)/layout.js) provides the shell.
  const sections = (doc && doc.sections) || [];
  const body = renderLegacySections(sections);
  return <main dangerouslySetInnerHTML={{ __html: body }} />;
}
