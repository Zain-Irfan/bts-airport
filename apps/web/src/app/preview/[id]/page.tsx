import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CmsPageView } from "@/components/cms/CmsPageView";
import { authStaff } from "@/lib/auth";
import { getPageById } from "@/lib/cms/pages";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** Staff-only preview of a page, including drafts. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await authStaff())) notFound();
  const page = await getPageById((await params).id);
  if (!page) notFound();
  return (
    <>
      <p className="bg-gold px-4 py-2 text-center text-sm font-bold text-gold-foreground">
        Preview of the last saved version{page.status === "DRAFT" ? " — this page is a draft and not public" : ""}
      </p>
      <CmsPageView page={page} />
    </>
  );
}
