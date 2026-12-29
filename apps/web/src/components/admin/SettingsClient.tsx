"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { MediaPicker } from "@/components/admin/cms/MediaPicker";
import { Card, Field, SaveBar, sendJson, Toggle, useSaver } from "@/components/admin/cms/ui";
import type { SiteSettings } from "@/lib/cms/site-config";
import { SOCIAL_NETWORKS, WEEK_DAYS, type OpeningHours } from "@/lib/cms/types";

type StripeStatus = {
  mode: "test" | "live" | "none";
  maskedKey: string | null;
  webhookConfigured: boolean;
};

export function SettingsClient({ initial, stripe }: { initial: SiteSettings; stripe: StripeStatus }) {
  const saver = useSaver();
  const [form, setForm] = useState(initial);
  const set = (patch: Partial<SiteSettings>) => { setForm((f) => ({ ...f, ...patch })); saver.touch(); };
  const setDay = (i: number, patch: Partial<OpeningHours["days"][number]>) =>
    set({ hours: { ...form.hours, days: form.hours.days.map((d, x) => (x === i ? { ...d, ...patch } : d)) } });
  const labelColor = "var(--adm-text-muted)";

  const save = () =>
    saver.save(async () => {
      await sendJson("/api/admin/settings", "POST", {
        business_name: form.businessName,
        logo_url: form.logoUrl.startsWith("/assets/") ? "" : form.logoUrl,
        whatsapp_number: form.whatsapp,
        contact_phone: form.phone,
        contact_email: form.email,
        business_address: form.address,
        business_hours: form.hours,
        social_links: form.social,
      });
    });

  return (
    <div className="max-w-2xl space-y-5">
      <p className="text-sm" style={{ color: labelColor }}>
        These values update the whole website, including the business details Google reads, as soon as you save.
      </p>

      <Card title="Business">
        <Field label="Business name" value={form.businessName} onChange={(businessName) => set({ businessName })} hint="Used in the header, footer, page titles and structured data. Text inside the pages is edited under Pages." />
        <MediaPicker label="Logo" value={form.logoUrl} onChange={(m) => set({ logoUrl: m?.url ?? "/assets/logo-mrm.png" })} hint="A square picture with a transparent background works best. Remove it to go back to the original logo." />
      </Card>

      <Card title="Contact details">
        <Field label="Phone number (as you want it shown)" value={form.phone} onChange={(phone) => set({ phone })} />
        <Field label="WhatsApp number" value={form.whatsapp} onChange={(v) => set({ whatsapp: v.replace(/\D/g, "") })} hint="Digits only, with the country code, e.g. 447700140900" />
        <Field label="Email" type="email" value={form.email} onChange={(email) => set({ email })} hint="Shown on the website. New booking, contact form and driver application alerts are also sent here." />
        <Field label="Street" value={form.address.street} onChange={(street) => set({ address: { ...form.address, street } })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City" value={form.address.city} onChange={(city) => set({ address: { ...form.address, city } })} />
          <Field label="Postcode" value={form.address.postcode} onChange={(postcode) => set({ address: { ...form.address, postcode } })} />
        </div>
      </Card>

      <Card title="Opening hours">
        <Toggle label="Open 24/7" checked={form.hours.always} onChange={(always) => set({ hours: { ...form.hours, always } })} />
        {!form.hours.always &&
          WEEK_DAYS.map((day, i) => {
            const d = form.hours.days[i];
            const time = (key: "open" | "close") => (
              <input
                type="time"
                aria-label={`${day} ${key}`}
                value={d[key]}
                disabled={d.closed}
                onChange={(e) => setDay(i, { [key]: e.target.value })}
                className="h-9 rounded-lg border px-2 text-sm disabled:opacity-40"
                style={{ background: "var(--adm-input-bg)", borderColor: "var(--adm-input-border)", color: "var(--adm-input-text)" }}
              />
            );
            return (
              <div key={day} className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "var(--adm-text)" }}>
                <span className="w-24">{day}</span>
                {time("open")} – {time("close")}
                <Toggle label="Closed" checked={d.closed} onChange={(closed) => setDay(i, { closed })} />
              </div>
            );
          })}
      </Card>

      <Card title="Social profiles" hint="Only the ones you fill in appear in the footer.">
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_NETWORKS.map(({ key, label }) => (
            <Field key={key} label={label} type="url" placeholder="https://" value={form.social[key] ?? ""} onChange={(v) => set({ social: { ...form.social, [key]: v } })} />
          ))}
        </div>
      </Card>

      {/* Stripe (read-only: keys are set as server env vars) */}
      <div className="rounded-xl border p-6 space-y-4" style={{ background: "var(--adm-surface)", borderColor: "var(--adm-border)" }}>
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4" style={{ color: "var(--adm-accent-ink)" }} />
          <h2 className="text-sm font-semibold" style={{ color: "var(--adm-text)" }}>Stripe Payments</h2>
        </div>
        <div className="rounded-lg px-3 py-2 text-xs space-y-1.5" style={{ background: "var(--adm-surface-2)", color: labelColor }}>
          <div>
            Status:{" "}
            {stripe.mode === "live" && <span className="font-semibold text-emerald-500">Live — taking real payments</span>}
            {stripe.mode === "test" && <span className="font-semibold text-amber-500">Test mode — no real money is taken</span>}
            {stripe.mode === "none" && <span className="font-semibold text-red-400">Not configured — customers can&apos;t pay online</span>}
          </div>
          {stripe.maskedKey && (
            <div>
              Secret key: <span className="font-mono" style={{ color: "var(--adm-text-sub)" }}>{stripe.maskedKey}</span>
            </div>
          )}
          <div>
            Webhook:{" "}
            {stripe.webhookConfigured ? (
              <span className="font-semibold text-emerald-500">Connected ✓</span>
            ) : (
              <span className="font-semibold text-amber-500">Not set — bookings are still created on the success page</span>
            )}
          </div>
        </div>
        <p className="text-xs" style={{ color: labelColor }}>
          Keys are set on the server as <span className="font-mono">STRIPE_SECRET_KEY</span> and{" "}
          <span className="font-mono">STRIPE_WEBHOOK_SECRET</span> (Stripe Dashboard → Developers). They are never shown in full here.
        </p>
      </div>

      <SaveBar saver={saver} onSave={save} />
    </div>
  );
}
