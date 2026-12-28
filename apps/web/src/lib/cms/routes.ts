// Server-only. Decides, for each public request, whether an address shows a page, redirects or is gone.
// Used by src/proxy.ts, so it keeps a small in-memory table instead of querying on every request.
import { prisma } from "@/lib/prisma";

export type RouteTable = {
  /** public address → internal route that renders it */
  rewrites: Map<string, string>;
  redirects: Map<string, { to: string; status: number }>;
  /** real routes that must answer 404 (drafts, or moved without a redirect) */
  gone: Set<string>;
};

const TTL_MS = 10_000;
const store = globalThis as unknown as { __cmsRoutes?: { table: RouteTable; at: number } };

/** Call after any change to pages or redirects. Other processes pick it up within TTL_MS. */
export function invalidateRouteTable() {
  store.__cmsRoutes = undefined;
}

export async function getRouteTable(): Promise<RouteTable> {
  const cached = store.__cmsRoutes;
  if (cached && Date.now() - cached.at < TTL_MS) return cached.table;
  try {
    const table = await buildRouteTable();
    store.__cmsRoutes = { table, at: Date.now() };
    return table;
  } catch (error) {
    console.error("[cms] could not load page routes", error);
    // Keep serving with what we had; retry after the TTL rather than on every request.
    const table = cached?.table ?? { rewrites: new Map(), redirects: new Map(), gone: new Set() };
    store.__cmsRoutes = { table, at: Date.now() };
    return table;
  }
}

async function buildRouteTable(): Promise<RouteTable> {
  const [pages, redirects] = await Promise.all([
    prisma.page.findMany({
      select: { id: true, path: true, builtinPath: true, status: true, sectionsOnly: true },
    }),
    prisma.redirect.findMany({ select: { fromPath: true, toUrl: true, statusCode: true } }),
  ]);

  const table: RouteTable = {
    rewrites: new Map(),
    redirects: new Map(redirects.map((r) => [r.fromPath, { to: r.toUrl, status: r.statusCode }])),
    gone: new Set(),
  };
  for (const page of pages) {
    const published = page.status === "PUBLISHED";
    if (page.builtinPath && (!published || page.path !== page.builtinPath)) table.gone.add(page.builtinPath);
    if (!published) continue;
    if (!page.builtinPath || page.sectionsOnly) table.rewrites.set(page.path, `/cms/${page.id}`);
    else if (page.path !== page.builtinPath) table.rewrites.set(page.path, page.builtinPath);
  }
  return table;
}
