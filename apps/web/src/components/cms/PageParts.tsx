import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionList } from "@/components/cms/SectionList";
import { getSiteSettings } from "@/lib/site-settings";
import { buildJsonLd, jsonLdHtml } from "@/lib/cms/schema";
import type { ResolvedPage } from "@/lib/cms/pages";

/** Breadcrumb trail under the header. */
export function PageBreadcrumbs({ page }: { page: ResolvedPage }) {
  if (page.breadcrumbs.length < 2) return null;
  return (
    <nav aria-label="Breadcrumb" className="theme-navy border-b border-white/10 bg-navy-deep">
      <ol className="container mx-auto flex flex-wrap items-center gap-x-1.5 px-4 py-2.5 text-xs text-muted-foreground">
        {page.breadcrumbs.map((crumb, i) => {
          const last = i === page.breadcrumbs.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden />}
              {last ? (
                <span aria-current="page" className="text-foreground">{crumb.label}</span>
              ) : (
                <Link href={crumb.path} className="transition-colors hover:text-gold">{crumb.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Structured data for the page. `sectionsOnly`: the original design (and its FAQs) is not shown. */
export async function PageSchema({ page, sectionsOnly = false }: { page: ResolvedPage; sectionsOnly?: boolean }) {
  const site = await getSiteSettings();
  let custom: unknown = null;
  try {
    custom = page.customJsonLd ? JSON.parse(page.customJsonLd) : null;
  } catch {
    // checked when saved
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(buildJsonLd(page, site, { sectionsOnly })) }}
      />
      {custom ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(custom) }} />
      ) : null}
    </>
  );
}

/** For the designed pages: extra sections from the admin, plus structured data. Goes just above the footer. */
export function PageExtras({ page }: { page: ResolvedPage }) {
  return (
    <>
      <SectionList sections={page.content.sections} />
      <PageSchema page={page} />
    </>
  );
}
