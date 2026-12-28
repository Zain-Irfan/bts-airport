import { prisma } from "@/lib/prisma";
import { BUILTIN_PAGES, findBuiltinDefinition } from "@/lib/cms/builtin-pages";
import { getSiteUrl } from "@/lib/cms/site-url";

export const dynamic = "force-dynamic";

const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Every published page that search engines may index and that is its own canonical. */
export async function GET() {
  const base = getSiteUrl();
  const rows = await prisma.page.findMany({
    select: {
      path: true, builtinPath: true, status: true, noIndex: true, canonicalUrl: true, createdAt: true, updatedAt: true,
    },
    orderBy: { path: "asc" },
  });
  const known = new Set(rows.map((r) => r.builtinPath));
  const entries: { path: string; lastmod?: Date }[] = BUILTIN_PAGES.filter(
    (p) => !known.has(p.path) && !p.canonical,
  ).map((p) => ({ path: p.path }));

  for (const row of rows) {
    if (row.status !== "PUBLISHED" || row.noIndex) continue;
    const canonical = row.canonicalUrl || findBuiltinDefinition(row.builtinPath)?.canonical;
    if (canonical && canonical !== row.path && canonical !== `${base}${row.path}`) continue;
    // Built-in rows are created automatically; until someone edits one its date says nothing about the page.
    const edited = !row.builtinPath || row.updatedAt.getTime() - row.createdAt.getTime() > 1000;
    entries.push({ path: row.path, lastmod: edited ? row.updatedAt : undefined });
  }

  const urls = entries.map(
    ({ path, lastmod }) =>
      `<url><loc>${escapeXml(base + path)}</loc>${lastmod ? `<lastmod>${lastmod.toISOString()}</lastmod>` : ""}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
