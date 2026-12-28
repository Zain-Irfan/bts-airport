import { getSeoSettings } from "@/lib/site-settings";
import { getSiteUrl } from "@/lib/cms/site-url";

export const dynamic = "force-dynamic";

/** Text from Admin → SEO Settings; the sitemap line is always added. */
export async function GET() {
  const { robotsTxt } = await getSeoSettings();
  const body = `${robotsTxt.replace(/^\s*sitemap:.*$/gim, "").trim()}\n\nSitemap: ${getSiteUrl()}/sitemap.xml\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
