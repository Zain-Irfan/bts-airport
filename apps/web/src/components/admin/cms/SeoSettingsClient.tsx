"use client";

import { useState } from "react";
import { MediaPicker } from "@/components/admin/cms/MediaPicker";
import { Card, Field, SaveBar, sendJson, Toggle, useSaver } from "@/components/admin/cms/ui";
import { applyTitleFormat, DEFAULT_SHARE_IMAGE } from "@/lib/cms/site-config";
import type { SeoSettings } from "@/lib/site-settings";

export function SeoSettingsClient({ seo, businessName, siteUrl }: { seo: SeoSettings; businessName: string; siteUrl: string }) {
  const saver = useSaver();
  const t = seo.tracking;
  const [form, setForm] = useState({
    title_format: seo.titleFormat,
    default_share_image: seo.shareImage,
    gtm_id: t.gtmId,
    ga4_id: t.ga4Id,
    google_verification: seo.googleVerification,
    bing_verification: seo.bingVerification,
    custom_head_code: t.customHead,
    custom_body_code: t.customBody,
    custom_code_needs_consent: t.customNeedsConsent,
    robots_txt: seo.robotsTxt,
    cookie_title: t.cookie.title,
    cookie_text: t.cookie.text,
    cookie_accept: t.cookie.accept,
    cookie_reject: t.cookie.reject,
  });
  const set = (patch: Partial<typeof form>) => { setForm((f) => ({ ...f, ...patch })); saver.touch(); };
  const blocksEverything = /^\s*disallow:\s*\/\s*$/im.test(form.robots_txt);

  return (
    <div className="max-w-3xl space-y-5">
      <Card title="Defaults for every page">
        <Field
          label="Meta title format"
          value={form.title_format}
          onChange={(title_format) => set({ title_format })}
          hint={<>For pages without their own meta title. {"{page}"} is the page name, {"{business}"} the business name. Example: {applyTitleFormat(form.title_format, "About Us", businessName)}</>}
        />
        <MediaPicker label="Default share image" value={form.default_share_image} onChange={(m) => set({ default_share_image: m?.url ?? DEFAULT_SHARE_IMAGE })} hint="Shown on WhatsApp, Facebook and so on when a page has no share image of its own. 1200 × 630 works best. Remove it to go back to the original image." />
      </Card>

      <Card title="Tracking" hint="Tag Manager and Analytics load only after a visitor accepts cookies, as UK law requires. They never load in this admin panel.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Google Tag Manager ID" mono value={form.gtm_id} onChange={(v) => set({ gtm_id: v.trim().toUpperCase() })} placeholder="GTM-ABC1234" />
          <Field label="Google Analytics 4 ID" mono value={form.ga4_id} onChange={(v) => set({ ga4_id: v.trim().toUpperCase() })} placeholder="G-ABC1234567" />
        </div>
        {form.gtm_id && form.ga4_id && (
          <p className="text-xs font-medium text-amber-500">If Tag Manager already contains your Analytics tag, leave the Analytics ID empty. Otherwise every visit is counted twice.</p>
        )}
        <Field label="Google Search Console verification" mono value={form.google_verification} onChange={(google_verification) => set({ google_verification })} hint="Choose the “HTML tag” method in Search Console and paste the tag or its code." />
        <Field label="Bing Webmaster Tools verification" mono value={form.bing_verification} onChange={(bing_verification) => set({ bing_verification })} />
      </Card>

      <Card title="Custom code" hint="For other tools (chat, heatmaps, pixels). It runs on every public page, including checkout, so only paste code from services you trust.">
        <Field label="Code for <head>" mono rows={8} value={form.custom_head_code} onChange={(custom_head_code) => set({ custom_head_code })} hint="<meta> and <link> tags are always included. Scripts follow the setting below." />
        <Field label="Code for the end of <body>" mono rows={6} value={form.custom_body_code} onChange={(custom_body_code) => set({ custom_body_code })} />
        <Toggle label="Run these scripts only after cookies are accepted" checked={form.custom_code_needs_consent} onChange={(custom_code_needs_consent) => set({ custom_code_needs_consent })} hint="Keep this on unless the code sets no analytics or marketing cookies." />
      </Card>

      <Card title="Cookie banner" hint="Appears by itself as soon as there is something to ask consent for: a Tag Manager or Analytics ID, or custom scripts.">
        <Field label="Title" value={form.cookie_title} onChange={(cookie_title) => set({ cookie_title })} />
        <Field label="Text" rows={3} value={form.cookie_text} onChange={(cookie_text) => set({ cookie_text })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Accept button" value={form.cookie_accept} onChange={(cookie_accept) => set({ cookie_accept })} />
          <Field label="Reject button" value={form.cookie_reject} onChange={(cookie_reject) => set({ cookie_reject })} />
        </div>
      </Card>

      <Card title="robots.txt and sitemap" hint={<>The sitemap at <a className="underline" href="/sitemap.xml" target="_blank">{siteUrl}/sitemap.xml</a> updates itself, and its address is added to robots.txt for you.</>}>
        <Field label="robots.txt" mono rows={8} value={form.robots_txt} onChange={(robots_txt) => set({ robots_txt })} hint="Empty it and save to go back to the default." />
        {blocksEverything && <p className="text-xs font-semibold text-red-500">“Disallow: /” tells search engines to stay away from the whole website.</p>}
      </Card>

      <SaveBar saver={saver} onSave={() => saver.save(async () => { await sendJson("/api/admin/settings", "POST", {
        ...form,
        default_share_image: form.default_share_image === DEFAULT_SHARE_IMAGE ? "" : form.default_share_image,
      }); })} />
    </div>
  );
}
