"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaqFields, SectionsEditor } from "@/components/admin/cms/SectionsEditor";
import { MediaPicker } from "@/components/admin/cms/MediaPicker";
import { RichTextField } from "@/components/admin/cms/RichTextField";
import { Card, Field, SaveBar, SecondaryButton, SelectField, sendJson, Toggle, useSaver } from "@/components/admin/cms/ui";
import { META_DESCRIPTION_MAX, META_TITLE_MAX, SCHEMA_TYPES, type Faq, type PageContent, type TextField } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

type PageForm = {
  name: string; path: string; status: "DRAFT" | "PUBLISHED"; metaTitle: string; metaDescription: string; h1: string;
  breadcrumbLabel: string; canonicalUrl: string; noIndex: boolean; shareImageUrl: string; schemaType: string;
  customJsonLd: string; sectionsOnly: boolean; content: PageContent;
};
type Defaults = {
  isHome: boolean; title: string; description: string; h1: string; breadcrumb: string; canonical: string;
  schemaType: string; faqs: Faq[] | null; texts: TextField[];
};

const TABS = [["seo", "SEO"], ["content", "Content"], ["schema", "Schema"]] as const;

export function PageEditor({ id, initial, defaults, titleFormat, siteUrl }: {
  id: string; initial: PageForm; defaults: Defaults | null; titleFormat: string; siteUrl: string;
}) {
  const router = useRouter();
  const saver = useSaver();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState({ path: initial.path, status: initial.status });
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("seo");

  const set = (patch: Partial<PageForm>) => { setForm((f) => ({ ...f, ...patch })); saver.touch(); };
  const setContent = (patch: Partial<PageContent>) => { setForm((f) => ({ ...f, content: { ...f.content, ...patch } })); saver.touch(); };

  const name = form.name || "Page";
  const auto = {
    title: defaults?.title ?? titleFormat.replace("{page}", name),
    description: defaults?.description ?? form.content.intro,
    h1: defaults?.h1 ?? name,
    breadcrumb: defaults?.breadcrumb ?? name,
  };
  const showsDesign = defaults && !form.sectionsOnly;
  const canPreview = !showsDesign;

  const save = () =>
    saver.save(async () => {
      // Store only wording that differs from the original.
      const originals = new Map(defaults?.texts.map((t) => [t.key, t.value]));
      const texts = Object.fromEntries(
        Object.entries(form.content.texts).filter(([key, v]) => v.trim() && v !== originals.get(key)),
      );
      const content = { ...form.content, texts };
      const res = await sendJson<{ path: string; redirectedFrom: string | null }>(`/api/admin/cms/pages/${id}`, "PUT", { ...form, content });
      setForm((f) => ({ ...f, path: res.path, content }));
      setSaved({ path: res.path, status: form.status });
      router.refresh();
      if (res.redirectedFrom) return `Saved. ${res.redirectedFrom} now redirects (301) to ${res.path}, and menu links are updated.`;
      return form.status === "PUBLISHED" ? "Saved. The website is updated." : "Draft saved. It is not public.";
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex gap-1 rounded-lg border p-1" style={{ borderColor: "var(--adm-border)", background: "var(--adm-surface)" }}>
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn("cursor-pointer rounded-md px-4 py-2 text-sm font-semibold", tab === key && "bg-[#F5B21B] text-[#0B1F3A]")}
              style={tab === key ? undefined : { color: "var(--adm-text-sub)" }}
            >
              {label}
            </button>
          ))}
        </div>
        <SecondaryButton disabled={!canPreview && saved.status !== "PUBLISHED"} onClick={() => window.open(canPreview ? `/preview/${id}` : saved.path, "_blank", "noopener")}>
          {canPreview ? "Preview last saved version" : "View page"}
        </SecondaryButton>
      </div>

      {tab === "seo" && (
        <>
          <Card title="Google preview" hint="How the page can look in search results. Google sometimes picks its own text.">
            <div className="max-w-xl rounded-lg bg-white p-4 font-sans">
              <p className="truncate text-sm text-[#4d5156]">{siteUrl}{form.path === "/" ? "" : form.path}</p>
              <p className="truncate text-xl text-[#1a0dab]">{form.metaTitle || auto.title}</p>
              <p className="line-clamp-2 text-sm text-[#4d5156]">{form.metaDescription || auto.description || "No description yet."}</p>
            </div>
          </Card>

          <Card title="Search engines">
            <Field label="Meta title" value={form.metaTitle} onChange={(metaTitle) => set({ metaTitle })} placeholder={auto.title} recommended={META_TITLE_MAX} hint="Shown exactly as typed. Leave empty to use the grey default." />
            <Field label="Meta description" rows={3} value={form.metaDescription} onChange={(metaDescription) => set({ metaDescription })} placeholder={auto.description} recommended={META_DESCRIPTION_MAX} />
            <Field label="H1 heading" value={form.h1} onChange={(h1) => set({ h1 })} placeholder={auto.h1} hint="The large heading on the page itself. Separate from the meta title." />
          </Card>

          <Card title="Address and visibility">
            {defaults?.isHome ? (
              <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>The homepage always lives at / and is always published.</p>
            ) : (
              <>
                <Field
                  label="URL slug"
                  mono
                  value={form.path}
                  onChange={(path) => set({ path })}
                  hint={
                    form.path !== saved.path && saved.status === "PUBLISHED"
                      ? `When you save, ${saved.path} will redirect (301) here automatically.`
                      : "The part after the domain, e.g. /airport-transfers/heathrow"
                  }
                />
                <SelectField
                  label="Status"
                  value={form.status}
                  onChange={(status) => set({ status })}
                  options={[{ value: "DRAFT", label: "Draft (not public)" }, { value: "PUBLISHED", label: "Published" }]}
                />
              </>
            )}
            <Toggle label="Hide from search engines (noindex)" checked={form.noIndex} onChange={(noIndex) => set({ noIndex })} hint="Visitors can still open the page. It is also left out of the sitemap." />
            <Field label="Canonical URL" value={form.canonicalUrl} onChange={(canonicalUrl) => set({ canonicalUrl })} placeholder={defaults?.canonical || form.path} hint="Leave empty unless this page is a copy of another one." />
            <Field label="Breadcrumb label" value={form.breadcrumbLabel} onChange={(breadcrumbLabel) => set({ breadcrumbLabel })} placeholder={auto.breadcrumb} />
            <Field label="Page name (admin only)" value={form.name} onChange={(n) => set({ name: n })} />
            <MediaPicker label="Share image" value={form.shareImageUrl} onChange={(m) => set({ shareImageUrl: m?.url ?? "" })} hint="Shown when the page is shared on WhatsApp, Facebook and so on. 1200 × 630 works best. Empty = the site default." />
          </Card>
        </>
      )}

      {tab === "content" && (
        <>
          {defaults && (
            <Card title="Layout">
              <Toggle
                label="Hide the original design and show only my sections"
                checked={form.sectionsOnly}
                onChange={(sectionsOnly) => set({ sectionsOnly })}
                hint="Off: your sections appear under the original design, above the footer. You can switch back at any time."
              />
            </Card>
          )}

          {!showsDesign && (
            <Card title="Top of the page">
              <RichTextField label="Introduction under the H1" rows={4} value={form.content.intro} onChange={(intro) => setContent({ intro })} />
              <Toggle label="Show the booking form" checked={form.content.showBookingForm} onChange={(showBookingForm) => setContent({ showBookingForm })} />
            </Card>
          )}

          {showsDesign && defaults.texts.length > 0 && (
            <Card title="Text in the design" hint="To go back to the original wording, clear the box and save. **bold** and [link text](/page) work in paragraphs.">
              {defaults.texts.map((t) => {
                const value = form.content.texts[t.key] ?? t.value;
                return (
                  <Field
                    key={t.key}
                    label={t.label ?? (t.kind === "heading" ? "Heading" : "Paragraph")}
                    rows={t.kind === "heading" ? undefined : t.kind === "paragraphs" ? 7 : 3}
                    value={value}
                    onChange={(v) => setContent({ texts: { ...form.content.texts, [t.key]: v } })}
                  />
                );
              })}
            </Card>
          )}

          {showsDesign && defaults.faqs && (
            <Card
              title="FAQs in the design"
              actions={form.content.faqs && <SecondaryButton onClick={() => window.confirm("Go back to the original questions?") && setContent({ faqs: null })}>Restore original</SecondaryButton>}
            >
              <FaqFields items={form.content.faqs ?? defaults.faqs} onChange={(faqs) => setContent({ faqs })} />
            </Card>
          )}

          <Card title={showsDesign ? "Extra sections" : "Sections"} hint="Use the arrows to change the order.">
            <SectionsEditor sections={form.content.sections} onChange={(sections) => setContent({ sections })} />
          </Card>
        </>
      )}

      {tab === "schema" && (
        <Card title="Structured data (schema)" hint="Filled in from the page's own fields. Breadcrumbs, FAQs and your business details are added automatically.">
          <SelectField
            label="Schema type"
            value={form.schemaType}
            onChange={(schemaType) => set({ schemaType })}
            options={SCHEMA_TYPES}
            hint={form.schemaType === "auto" ? `Automatic for this page: ${defaults?.schemaType ?? "WebPage"}` : undefined}
          />
          <Field label="Extra custom JSON-LD (optional)" mono rows={12} value={form.customJsonLd} onChange={(customJsonLd) => set({ customJsonLd })} placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "…"\n}'} hint="Checked for valid JSON when you save. You can paste it with or without the <script> tag." />
        </Card>
      )}

      <SaveBar saver={saver} onSave={save} />
    </div>
  );
}
