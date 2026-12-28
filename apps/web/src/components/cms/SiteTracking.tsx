"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { TrackingSettings } from "@/lib/cms/site-config";

const COOKIE = "cookie_consent";
const CHANGE = "mrm:cookie-consent";
const OPEN = "mrm:cookie-settings";

/** "pending" = not known yet (server render) */
type Consent = "accepted" | "rejected" | "unset" | "pending";

function readConsent(): Consent {
  const value = /(?:^|; )cookie_consent=(accepted|rejected)/.exec(document.cookie)?.[1];
  return (value as Consent) ?? "unset";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

function saveConsent(value: "accepted" | "rejected") {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${value}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CHANGE));
}

const hasScripts = (t: TrackingSettings) => /<script/i.test(t.customHead) || Boolean(t.customBody.trim());
const needsBanner = (t: TrackingSettings) =>
  Boolean(t.gtmId || t.ga4Id || (t.customNeedsConsent && hasScripts(t)));

/** Tracking must never run on staff pages, or inside the draft preview. */
const isPrivatePath = (path: string) => /^\/(admin|preview)(\/|$)/.test(path);

/** Adds pasted HTML to the page. Scripts have to be re-created, or the browser won't run them. */
function injectHtml(html: string, parent: HTMLElement) {
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content.querySelectorAll("meta, link, title, noscript").forEach((el) => {
    // meta/link tags are already in the server HTML (see HeadTags); noscript is pointless once JS runs.
    if (parent === document.head || el.tagName === "NOSCRIPT") el.remove();
  });
  template.content.querySelectorAll("script").forEach((old) => {
    const script = document.createElement("script");
    for (const { name, value } of old.attributes) script.setAttribute(name, value);
    if (!old.hasAttribute("async") && old.src) script.async = false; // keep the pasted order
    script.text = old.text;
    old.replaceWith(script);
  });
  parent.append(template.content);
}

function loadScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.append(script);
}

function loadGoogle({ gtmId, ga4Id }: TrackingSettings) {
  const w = window as unknown as { dataLayer?: unknown[] };
  const dataLayer = (w.dataLayer ??= []);
  // gtag needs the `arguments` object itself, not an array.
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  gtag("consent", "default", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
    analytics_storage: "granted",
  });
  if (gtmId) {
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
  }
  if (ga4Id) {
    gtag("js", new Date());
    gtag("config", ga4Id);
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
  }
}

// Once per full page load, whatever the client-side navigation does.
const loaded = { google: false, custom: false };

/**
 * Tag Manager, Analytics and custom code from Admin → SEO Settings, plus the cookie banner.
 * UK rules (PECR) need consent before analytics or marketing cookies, so nothing loads until "Accept".
 */
export function SiteTracking({ tracking }: { tracking: TrackingSettings }) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribe, readConsent, () => "pending" as Consent);
  const [reopened, setReopened] = useState(false);
  const active = !isPrivatePath(pathname);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN, open);
    return () => window.removeEventListener(OPEN, open);
  }, []);

  useEffect(() => {
    if (!active || consent === "pending") return;
    const accepted = consent === "accepted";
    if (accepted && !loaded.google) {
      loaded.google = true;
      if (tracking.gtmId || tracking.ga4Id) loadGoogle(tracking);
    }
    if (!loaded.custom && (accepted || !tracking.customNeedsConsent)) {
      loaded.custom = true;
      if (tracking.customHead.trim()) injectHtml(tracking.customHead, document.head);
      if (tracking.customBody.trim()) injectHtml(tracking.customBody, document.body);
    }
  }, [active, consent, tracking]);

  if (consent === "pending" || !active || !needsBanner(tracking) || (consent !== "unset" && !reopened)) return null;

  const choose = (value: "accepted" | "rejected") => {
    const withdrawn = value === "rejected" && consent === "accepted";
    saveConsent(value);
    setReopened(false);
    if (withdrawn) location.reload(); // stops the scripts that are already running
  };

  const { title, text, accept, reject } = tracking.cookie;
  return (
    <div
      role="region"
      aria-label={title}
      className="theme-light fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-6"
    >
      <p className="text-base font-bold text-foreground">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-body">{text}</p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="h-11 flex-1 cursor-pointer rounded-lg bg-navy px-5 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          {accept}
        </button>
        <button
          type="button"
          onClick={() => choose("rejected")}
          className="h-11 flex-1 cursor-pointer rounded-lg border border-border-strong px-5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
        >
          {reject}
        </button>
      </div>
    </div>
  );
}

/** Lets visitors change their choice; shown only after they made one. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const consent = useSyncExternalStore(subscribe, readConsent, () => "pending" as Consent);
  if (consent !== "accepted" && consent !== "rejected") return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN))}>
      Cookie settings
    </button>
  );
}
