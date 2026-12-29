// Client-safe shape and defaults of the site-wide settings that the header, footer and pages display.
import { DEFAULT_FOOTER, DEFAULT_HEADER, DEFAULT_HOURS } from "@/lib/cms/menu-defaults";
import type { FooterMenu, HeaderMenu, OpeningHours, SocialKey } from "@/lib/cms/types";

export type SiteSettings = {
  whatsapp: string; // digits only, e.g. "447700140900"
  phone: string; // display string for calls, e.g. "+44 2080 5090 14"
  email: string;
  businessName: string;
  logoUrl: string;
  address: { street: string; city: string; postcode: string };
  hours: OpeningHours;
  social: Partial<Record<SocialKey, string>>;
  header: HeaderMenu;
  footer: FooterMenu;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsapp: "447700140900",
  phone: "+44 2080 5090 14",
  email: "support@BTS.uk",
  businessName: "MRM Executive Voyage",
  logoUrl: "/assets/logo-mrm.png",
  address: { street: "450 Bath Rd", city: "London", postcode: "UB7 0EB" },
  hours: DEFAULT_HOURS,
  social: {},
  header: DEFAULT_HEADER,
  footer: DEFAULT_FOOTER,
};

/** Tracking + cookie banner settings, used in the browser. */
export type TrackingSettings = {
  gtmId: string;
  ga4Id: string;
  customHead: string;
  customBody: string;
  customNeedsConsent: boolean;
  cookie: { title: string; text: string; accept: string; reject: string };
};

export const DEFAULT_COOKIE = {
  title: "Cookies on this site",
  text: "We use analytics and marketing cookies to understand how the site is used and to improve it. They are only set if you accept.",
  accept: "Accept",
  reject: "Reject",
};

export const DEFAULT_TITLE_FORMAT = "{page} | {business}";

/** Shown when a page is shared, until the admin picks another image (1200 × 630). */
export const DEFAULT_SHARE_IMAGE = "/assets/share-mrm.jpg";

export const DEFAULT_ROBOTS = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Allow: /api/uploads/`;

export function applyTitleFormat(format: string, page: string, business: string): string {
  return (format || DEFAULT_TITLE_FORMAT).replaceAll("{page}", page).replaceAll("{business}", business);
}

export function addressLine({ street, city, postcode }: SiteSettings["address"]): string {
  return [street, [city, postcode].filter(Boolean).join(" "), "UK"].filter(Boolean).join(", ");
}

export function hoursLine(hours: OpeningHours): string {
  if (hours.always) return "Open 24/7";
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const label = (d: OpeningHours["days"][number]) => (d.closed ? "closed" : `${d.open}–${d.close}`);
  const groups: { from: number; to: number; text: string }[] = [];
  hours.days.forEach((day, i) => {
    const text = label(day);
    const last = groups.at(-1);
    if (last && last.text === text) last.to = i;
    else groups.push({ from: i, to: i, text });
  });
  return groups.map((g) => `${names[g.from]}${g.to > g.from ? `–${names[g.to]}` : ""} ${g.text}`).join(", ");
}
