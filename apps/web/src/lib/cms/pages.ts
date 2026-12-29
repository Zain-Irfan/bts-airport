// Server-only: resolves a page's SEO fields and content (admin edits over the defaults in builtin-pages.ts).
import { cache } from "react";
import type { Metadata } from "next";
import type { Page } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getSeoSettings, getSiteSettings } from "@/lib/site-settings";
import { applyTitleFormat, DEFAULT_SHARE_IMAGE } from "@/lib/cms/site-config";
import { BUILTIN_PAGES, findBuiltinDefinition, getBuiltinDefinition, type BuiltinPage } from "@/lib/cms/builtin-pages";
import { EMPTY_CONTENT, type Faq, type PageContent } from "@/lib/cms/types";
import { getSiteUrl } from "@/lib/cms/site-url";

export type Crumb = { label: string; path: string };

export type ResolvedPage = {
  path: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  /** Set only when an admin changed the H1, so pages can keep their styled default heading */
  customH1: string | null;
  canonical: string; // absolute
  noIndex: boolean;
  shareImage: string;
  schemaType: string;
  customJsonLd: string | null;
  breadcrumbs: Crumb[];
  content: PageContent;
  faqs: Faq[];
  texts: Record<string, string>;
  updatedAt: Date | null;
  createdAt: Date | null;
};

export function parseContent(raw: string | null | undefined): PageContent {
  if (!raw) return EMPTY_CONTENT;
  try {
    return { ...EMPTY_CONTENT, ...(JSON.parse(raw) as Partial<PageContent>) };
  } catch {
    return EMPTY_CONTENT;
  }
}

const breadcrumbLabel = (row: Pick<Page, "breadcrumbLabel" | "builtinPath" | "name">) =>
  row.breadcrumbLabel || findBuiltinDefinition(row.builtinPath)?.breadcrumb || row.name;

/** Published address → breadcrumb label, for every page. */
const getPageIndex = cache(async (): Promise<Map<string, string>> => {
  const index = new Map(BUILTIN_PAGES.map((p) => [p.path, p.breadcrumb]));
  try {
    const rows = await prisma.page.findMany({
      select: { path: true, builtinPath: true, status: true, breadcrumbLabel: true, name: true },
    });
    for (const row of rows) if (row.builtinPath) index.delete(row.builtinPath);
    for (const row of rows) if (row.status === "PUBLISHED") index.set(row.path, breadcrumbLabel(row));
  } catch {
    // database unavailable: defaults
  }
  return index;
});

async function buildBreadcrumbs(path: string, ownLabel: string): Promise<Crumb[]> {
  const index = await getPageIndex();
  const crumbs: Crumb[] = [{ label: index.get("/") ?? "Home", path: "/" }];
  if (path === "/") return crumbs;
  const parts = path.split("/").filter(Boolean);
  for (let i = 1; i < parts.length; i++) {
    const parent = `/${parts.slice(0, i).join("/")}`;
    const label = index.get(parent);
    if (label) crumbs.push({ label, path: parent });
  }
  return [...crumbs, { label: ownLabel, path }];
}

async function resolve(row: Page | null, def: BuiltinPage | undefined): Promise<ResolvedPage> {
  const [site, seo] = await Promise.all([getSiteSettings(), getSeoSettings()]);
  const base = getSiteUrl();
  const path = row?.path ?? def!.path;
  const content = parseContent(row?.content);
  const name = def?.name ?? row!.name;
  const defaultTitle = def?.title ?? row!.name;
  const ownLabel = row ? breadcrumbLabel(row) : def!.breadcrumb;

  const canonical = row?.canonicalUrl || def?.canonical || path;
  const schemaType = row && row.schemaType !== "auto" ? row.schemaType : (def?.schemaType ?? "WebPage");

  return {
    path,
    name,
    // A title typed by an admin is used exactly as written; the format only applies to default titles.
    title:
      row?.metaTitle ||
      (def?.absoluteTitle ? defaultTitle : applyTitleFormat(seo.titleFormat, defaultTitle, site.businessName)),
    description: row?.metaDescription || def?.description || content.intro,
    h1: row?.h1 || def?.h1 || name,
    customH1: row?.h1 || null,
    canonical: canonical.startsWith("/") ? `${base}${canonical === "/" ? "/" : canonical}` : canonical,
    noIndex: row?.noIndex ?? false,
    shareImage: row?.shareImageUrl || seo.shareImage,
    schemaType,
    customJsonLd: row?.customJsonLd ?? null,
    breadcrumbs: await buildBreadcrumbs(path, ownLabel),
    content,
    faqs: content.faqs ?? def?.faqs ?? [],
    texts: { ...Object.fromEntries((def?.texts ?? []).map((t) => [t.key, t.value])), ...content.texts },
    updatedAt: row?.updatedAt ?? null,
    createdAt: row?.createdAt ?? null,
  };
}

/** For the pages in src/app: pass the route's own path, even if an admin moved the page. */
export const getBuiltinPage = cache(async (builtinPath: string): Promise<ResolvedPage> => {
  const def = getBuiltinDefinition(builtinPath);
  const row = await prisma.page.findUnique({ where: { builtinPath } }).catch(() => null);
  return resolve(row, def);
});

/** For pages rendered from sections (/cms/<id>, /preview/<id>). */
export const getPageById = cache(async (id: string): Promise<(ResolvedPage & { status: Page["status"] }) | null> => {
  const row = await prisma.page.findUnique({ where: { id } });
  if (!row) return null;
  return { ...(await resolve(row, findBuiltinDefinition(row.builtinPath))), status: row.status };
});

export async function pageMetadata(page: ResolvedPage): Promise<Metadata> {
  const { businessName } = await getSiteSettings();
  const images = page.shareImage
    ? [page.shareImage === DEFAULT_SHARE_IMAGE ? { url: page.shareImage, width: 1200, height: 630, alt: businessName } : page.shareImage]
    : undefined;
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: page.canonical },
    robots: page.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: page.title,
      description: page.description,
      url: page.canonical,
      siteName: businessName,
      locale: "en_GB",
      type: page.schemaType === "Article" ? "article" : "website",
      images,
    },
    twitter: { card: images ? "summary_large_image" : "summary", images },
  };
}

export const builtinMetadata = async (builtinPath: string) => pageMetadata(await getBuiltinPage(builtinPath));

/** Creates a row for each built-in page that has none yet, so the admin can list and edit them all alike. */
export async function ensureBuiltinRows() {
  await prisma.page.createMany({
    data: BUILTIN_PAGES.map((p) => ({
      path: p.path,
      builtinPath: p.path,
      name: p.name,
      status: "PUBLISHED" as const,
      content: "{}",
    })),
    skipDuplicates: true,
  });
}
