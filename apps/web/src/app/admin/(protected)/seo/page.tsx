import { requireStaff } from "@/lib/auth";
import type { Metadata } from "next";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { SeoSettingsClient } from "@/components/admin/cms/SeoSettingsClient";
import { getSiteUrl } from "@/lib/cms/site-url";
import { getSeoSettings, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SEO Settings" };

export default async function SeoPage() {
  await requireStaff();
  const [seo, site] = await Promise.all([getSeoSettings(), getSiteSettings()]);
  return (
    <>
      <AdminTopbar title="SEO Settings" />
      <AdminPageContent>
        <SeoSettingsClient seo={seo} businessName={site.businessName} siteUrl={getSiteUrl()} />
      </AdminPageContent>
    </>
  );
}
