// Turns untrusted JSON from the admin screens into clean values. Throws CmsError with a readable message.
import { isSafeUrl, normalisePath, pagePathError } from "@/lib/cms/paths";
import {
  SCHEMA_TYPES,
  SOCIAL_NETWORKS,
  type CmsImage,
  type Faq,
  type FooterMenu,
  type HeaderMenu,
  type MenuLink,
  type OpeningHours,
  type PageContent,
  type Section,
} from "@/lib/cms/types";

export class CmsError extends Error {}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export function str(v: unknown, max: number, field: string): string {
  const s = typeof v === "string" ? v.trim() : "";
  if (s.length > max) throw new CmsError(`${field} is too long (max ${max} characters).`);
  return s;
}
const optional = (v: unknown, max: number, field: string) => str(v, max, field) || null;
const id = (v: unknown) => (typeof v === "string" && /^[\w-]{1,120}$/.test(v) ? v : crypto.randomUUID());

export function url(v: unknown, field: string, { required = true } = {}): string {
  const s = str(v, 500, field);
  if (!s && !required) return "";
  if (!isSafeUrl(s)) throw new CmsError(`${field}: enter a page address like /about-us or a full https:// link.`);
  return s;
}

function image(v: unknown): CmsImage | null {
  const o = obj(v);
  if (!o.url) return null;
  const size = (n: unknown) => (typeof n === "number" && n > 0 && n < 20000 ? Math.round(n) : undefined);
  const src = url(o.url, "Image");
  if (!src.startsWith("/")) throw new CmsError("Choose images from the library, not from another website.");
  return { url: src, width: size(o.width), height: size(o.height) };
}

const faqs = (v: unknown): Faq[] =>
  arr(v)
    .map((f) => ({ q: str(obj(f).q, 300, "FAQ question"), a: str(obj(f).a, 3000, "FAQ answer") }))
    .filter((f) => f.q || f.a)
    .map((f) => {
      if (!f.q || !f.a) throw new CmsError(`FAQ "${f.q || f.a.slice(0, 40)}" needs both a question and an answer.`);
      return f;
    });

function section(v: unknown): Section {
  const o = obj(v);
  const base = { id: id(o.id), heading: str(o.heading, 200, "Section heading") };
  switch (o.type) {
    case "text":
      return { ...base, type: "text", body: str(o.body, 30000, "Text section") };
    case "image":
      return {
        ...base,
        type: "image",
        image: image(o.image),
        mobileImage: image(o.mobileImage),
        alt: str(o.alt, 255, "Alt text"),
        caption: str(o.caption, 500, "Caption"),
      };
    case "fares": {
      const columns = arr(o.columns).map((c) => str(c, 80, "Column name")).slice(0, 8);
      if (!columns.length) throw new CmsError("The fares table needs at least one column.");
      return {
        ...base,
        type: "fares",
        intro: str(o.intro, 3000, "Fares introduction"),
        columns,
        rows: arr(o.rows)
          .slice(0, 200)
          .map((r) => columns.map((_, i) => str(arr(r)[i], 200, "Fares table cell")))
          .filter((r) => r.some(Boolean)),
        note: str(o.note, 1000, "Fares note"),
      };
    }
    case "reviews":
      return {
        ...base,
        type: "reviews",
        items: arr(o.items)
          .map((r) => ({
            name: str(obj(r).name, 100, "Reviewer name"),
            text: str(obj(r).text, 2000, "Review"),
            rating: Math.min(5, Math.max(1, Math.round(Number(obj(r).rating) || 5))),
            source: str(obj(r).source, 100, "Review source"),
          }))
          .filter((r) => r.text),
      };
    case "faqs":
      return { ...base, type: "faqs", items: faqs(o.items) };
    case "button": {
      const label = str(o.label, 80, "Button text");
      if (!label) throw new CmsError("A button section needs button text.");
      return {
        ...base,
        type: "button",
        text: str(o.text, 3000, "Button section text"),
        label,
        url: url(o.url, `Button "${label}"`),
        newTab: o.newTab === true,
      };
    }
    default:
      throw new CmsError("Unknown section type.");
  }
}

export function pageContent(v: unknown): PageContent {
  const o = obj(v);
  const texts: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj(o.texts))) {
    if (/^[\w-]{1,80}$/.test(key)) texts[key] = str(value, 10000, "Page text");
  }
  return {
    intro: str(o.intro, 3000, "Introduction"),
    showBookingForm: o.showBookingForm !== false,
    sections: arr(o.sections).slice(0, 100).map(section),
    faqs: Array.isArray(o.faqs) ? faqs(o.faqs) : null,
    texts,
  };
}

/** Accepts JSON-LD with or without its <script> tag; returns formatted JSON or null. */
export function customJsonLd(v: unknown): string | null {
  const raw = str(v, 50000, "Custom JSON-LD")
    .replace(/^<script[^>]*>/i, "")
    .replace(/<\/script>$/i, "")
    .trim();
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new CmsError(`Custom JSON-LD is not valid JSON: ${(e as Error).message}`);
  }
  if (!data || typeof data !== "object") throw new CmsError("Custom JSON-LD must be an object or a list of objects.");
  return JSON.stringify(data, null, 2);
}

export function pageFields(body: unknown) {
  const o = obj(body);
  const path = o.path === "/" ? "/" : normalisePath(str(o.path, 250, "URL slug"));
  const error = path === "/" ? null : pagePathError(path);
  if (error) throw new CmsError(`URL slug: ${error}`);
  const name = str(o.name, 160, "Page name");
  if (!name) throw new CmsError("Give the page a name.");
  const schemaType = str(o.schemaType, 40, "Schema type") || "auto";
  if (!SCHEMA_TYPES.some((t) => t.value === schemaType)) throw new CmsError("Unknown schema type.");
  const canonical = url(o.canonicalUrl, "Canonical URL", { required: false });
  if (canonical && !/^(\/|https?:\/\/)/i.test(canonical)) {
    throw new CmsError("Canonical URL: enter a page address like /about-us or a full https:// link.");
  }
  return {
    path,
    name,
    status: o.status === "PUBLISHED" ? ("PUBLISHED" as const) : ("DRAFT" as const),
    metaTitle: optional(o.metaTitle, 255, "Meta title"),
    metaDescription: optional(o.metaDescription, 500, "Meta description"),
    h1: optional(o.h1, 255, "H1 heading"),
    breadcrumbLabel: optional(o.breadcrumbLabel, 120, "Breadcrumb label"),
    canonicalUrl: canonical || null,
    noIndex: o.noIndex === true,
    shareImageUrl: image({ url: o.shareImageUrl })?.url ?? null,
    schemaType,
    customJsonLd: customJsonLd(o.customJsonLd),
    sectionsOnly: o.sectionsOnly === true,
    content: pageContent(o.content),
  };
}

export function redirectFields(body: unknown) {
  const o = obj(body);
  const fromPath = normalisePath(str(o.fromPath, 250, "Old address"));
  if (fromPath === "/") throw new CmsError("The homepage can't be redirected.");
  if (fromPath.length > 190) throw new CmsError("The old address is too long.");
  if (/^\/(admin|api|_next|cms|preview|media|payment|quotes|booking-summary)(\/|$)/.test(fromPath)) {
    throw new CmsError(`${fromPath} is used by the booking system and can't be redirected.`);
  }
  let toUrl = url(o.toUrl, "New address");
  if (!/^(\/|https?:\/\/)/i.test(toUrl)) throw new CmsError("New address: enter /a-page or a full https:// link.");
  if (toUrl.startsWith("/") && toUrl !== "/") toUrl = toUrl.replace(/\/+$/, "") || "/";
  if (toUrl.split(/[?#]/)[0].toLowerCase() === fromPath) throw new CmsError("The old and new address are the same.");
  return { fromPath, toUrl, statusCode: o.statusCode === 302 ? 302 : 301 };
}

// ── Site-wide settings: one validator per key; anything else is refused ──

const menuLink = (v: unknown): MenuLink => {
  const o = obj(v);
  const label = str(o.label, 80, "Menu text");
  if (!label) throw new CmsError("Every menu item needs a name.");
  return { id: id(o.id), label, url: url(o.url, `Menu item "${label}"`), newTab: o.newTab === true };
};

function headerMenu(v: unknown): HeaderMenu {
  const o = obj(v);
  const button = obj(o.button);
  const label = str(button.label, 40, "Header button text");
  return {
    items: arr(o.items).map((item) => {
      const children = arr(obj(item).children).map(menuLink);
      // A dropdown's own link is optional.
      if (children.length && !obj(item).url) {
        const name = str(obj(item).label, 80, "Menu text");
        if (!name) throw new CmsError("Every menu item needs a name.");
        return { id: id(obj(item).id), label: name, url: "", newTab: false, children };
      }
      return { ...menuLink(item), children };
    }),
    button: { label, url: label ? url(button.url, "Header button") : "", newTab: button.newTab === true },
  };
}

function footerMenu(v: unknown): FooterMenu {
  const o = obj(v);
  return {
    blurb: str(o.blurb, 500, "Footer text"),
    columns: arr(o.columns)
      .slice(0, 5)
      .map((c) => ({
        id: id(obj(c).id),
        title: str(obj(c).title, 80, "Column title"),
        links: arr(obj(c).links).map(menuLink),
      })),
    bottomLinks: arr(o.bottomLinks).map(menuLink),
  };
}

function openingHours(v: unknown): OpeningHours {
  const o = obj(v);
  const time = (t: unknown) => {
    if (typeof t !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) throw new CmsError("Opening hours: enter a time.");
    return t;
  };
  return {
    always: o.always === true,
    days: Array.from({ length: 7 }, (_, i) => {
      const d = obj(arr(o.days)[i]);
      return { closed: d.closed === true, open: time(d.open), close: time(d.close) };
    }),
  };
}

const text = (max: number, field: string) => (v: unknown) => str(v, max, field);
const pattern = (re: RegExp, message: string) => (v: unknown) => {
  const s = str(v, 200, "Value");
  if (s && !re.test(s)) throw new CmsError(message);
  return s;
};
const asJson = (fn: (v: unknown) => unknown) => (v: unknown) => JSON.stringify(fn(v));
/** Accepts the code itself or the whole <meta> tag it came in. */
const verification = (field: string) => (v: unknown) => {
  const s = str(v, 500, field);
  const code = /content\s*=\s*["']([^"']+)["']/i.exec(s)?.[1] ?? s;
  if (code && !/^[\w-]+$/.test(code)) throw new CmsError(`${field}: paste the code or the whole meta tag.`);
  return code;
};

const SETTINGS: Record<string, (v: unknown) => string> = {
  whatsapp_number: pattern(/^\d{7,15}$/, "WhatsApp number: digits only, with the country code."),
  contact_phone: text(40, "Phone number"),
  contact_email: pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid contact email."),
  business_name: text(80, "Business name"),
  logo_url: (v) => image({ url: v })?.url ?? "",
  business_address: asJson((v) => ({
    street: str(obj(v).street, 160, "Street"),
    city: str(obj(v).city, 80, "City"),
    postcode: str(obj(v).postcode, 12, "Postcode"),
  })),
  business_hours: asJson(openingHours),
  social_links: asJson((v) =>
    Object.fromEntries(
      SOCIAL_NETWORKS.flatMap(({ key, label }) => {
        const link = str(obj(v)[key], 500, label);
        if (!link) return [];
        if (!/^https:\/\/\S+$/i.test(link)) throw new CmsError(`${label}: enter the full https:// link to your profile.`);
        return [[key, link]];
      }),
    ),
  ),
  menu_header: asJson(headerMenu),
  menu_footer: asJson(footerMenu),
  title_format: (v) => {
    const s = str(v, 120, "Title format");
    if (s && !s.includes("{page}")) throw new CmsError("The title format must contain {page}.");
    return s;
  },
  default_share_image: (v) => image({ url: v })?.url ?? "",
  gtm_id: pattern(/^GTM-[A-Z0-9]+$/, "The Tag Manager ID looks like GTM-ABC1234."),
  ga4_id: pattern(/^G-[A-Z0-9]+$/, "The Analytics ID looks like G-ABC1234567."),
  google_verification: verification("Google Search Console"),
  bing_verification: verification("Bing Webmaster Tools"),
  custom_head_code: text(30000, "Custom head code"),
  custom_body_code: text(30000, "Custom body code"),
  custom_code_needs_consent: (v) => (v === false || v === "false" ? "false" : "true"),
  robots_txt: text(10000, "robots.txt"),
  cookie_title: text(120, "Cookie banner title"),
  cookie_text: text(1000, "Cookie banner text"),
  cookie_accept: text(40, "Accept button"),
  cookie_reject: text(40, "Reject button"),
};

export function settingsFields(body: unknown): [key: string, value: string][] {
  return Object.entries(obj(body)).map(([key, value]) => {
    const validate = Object.hasOwn(SETTINGS, key) ? SETTINGS[key] : null;
    if (!validate) throw new CmsError(`Unknown setting: ${key}`);
    return [key, validate(value)];
  });
}
