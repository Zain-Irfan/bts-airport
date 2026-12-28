import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { PageEditor } from "@/components/admin/cms/PageEditor";
import { findBuiltinDefinition } from "@/lib/cms/builtin-pages";
import { parseContent } from "@/lib/cms/pages";
import { applyTitleFormat } from "@/lib/cms/site-config";
import { getSiteUrl } from "@/lib/cms/site-url";
import { prisma } from "@/lib/prisma";
import { getSeoSettings, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const [row, seo, site] = await Promise.all([
    prisma.page.findUnique({ where: { id } }),
    getSeoSettings(),
    getSiteSettings(),
  ]);
  if (!row) notFound();
  const def = findBuiltinDefinition(row.builtinPath);

  return (
    <>
      <AdminTopbar title={row.name} />
      <AdminPageContent>
        <PageEditor
          key={row.id}
          id={row.id}
          siteUrl={getSiteUrl()}
          initial={{
            name: row.name,
            path: row.path,
            status: row.status,
            metaTitle: row.metaTitle ?? "",
            metaDescription: row.metaDescription ?? "",
            h1: row.h1 ?? "",
            breadcrumbLabel: row.breadcrumbLabel ?? "",
            canonicalUrl: row.canonicalUrl ?? "",
            noIndex: row.noIndex,
            shareImageUrl: row.shareImageUrl ?? "",
            schemaType: row.schemaType,
            customJsonLd: row.customJsonLd ?? "",
            sectionsOnly: row.sectionsOnly,
            content: parseContent(row.content),
          }}
          titleFormat={applyTitleFormat(seo.titleFormat, "{page}", site.businessName)}
          defaults={
            def
              ? {
                  isHome: def.path === "/",
                  title: def.absoluteTitle ? def.title : applyTitleFormat(seo.titleFormat, def.title, site.businessName),
                  description: def.description,
                  h1: def.h1,
                  breadcrumb: def.breadcrumb,
                  canonical: def.canonical ?? "",
                  schemaType: def.schemaType,
                  faqs: def.faqs ?? null,
                  texts: def.texts,
                }
              : null
          }
        />
      </AdminPageContent>
    </>
  );
}
