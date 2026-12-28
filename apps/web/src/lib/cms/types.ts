// Client-safe types shared by the public pages and the admin editor. No server imports here.

export type Faq = { q: string; a: string };

export type TextField = {
  key: string;
  kind: "heading" | "paragraph" | "paragraphs";
  value: string;
  label?: string;
};

export type CmsImage = { url: string; width?: number; height?: number };

export type Section = { id: string } & (
  | { type: "text"; heading: string; body: string }
  | { type: "image"; heading: string; image: CmsImage | null; mobileImage: CmsImage | null; alt: string; caption: string }
  | { type: "fares"; heading: string; intro: string; columns: string[]; rows: string[][]; note: string }
  | { type: "reviews"; heading: string; items: { name: string; text: string; rating: number; source: string }[] }
  | { type: "faqs"; heading: string; items: Faq[] }
  | { type: "button"; heading: string; text: string; label: string; url: string; newTab: boolean }
);
export type SectionType = Section["type"];

export type PageContent = {
  /** Shown under the H1 on pages built from sections */
  intro: string;
  showBookingForm: boolean;
  sections: Section[];
  /** Built-in pages: replaces the default FAQs. null = use the defaults */
  faqs: Faq[] | null;
  /** Built-in pages: changed wording only, by TextField key */
  texts: Record<string, string>;
};

export const EMPTY_CONTENT: PageContent = {
  intro: "",
  showBookingForm: true,
  sections: [],
  faqs: null,
  texts: {},
};

export type MenuLink = { id: string; label: string; url: string; newTab: boolean };
export type HeaderItem = MenuLink & { children: MenuLink[] };
export type HeaderMenu = { items: HeaderItem[]; button: { label: string; url: string; newTab: boolean } };
export type FooterMenu = {
  blurb: string;
  columns: { id: string; title: string; links: MenuLink[] }[];
  bottomLinks: MenuLink[];
};

export const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type OpeningHours = {
  always: boolean;
  days: { closed: boolean; open: string; close: string }[]; // Monday first
};

export const SOCIAL_NETWORKS = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "x", label: "X (Twitter)" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "google", label: "Google Business Profile" },
  { key: "trustpilot", label: "Trustpilot" },
] as const;
export type SocialKey = (typeof SOCIAL_NETWORKS)[number]["key"];

export const SCHEMA_TYPES = [
  { value: "auto", label: "Automatic (recommended)" },
  { value: "WebPage", label: "Web page" },
  { value: "TaxiService", label: "Taxi service" },
  { value: "Service", label: "Service" },
  { value: "AboutPage", label: "About page" },
  { value: "ContactPage", label: "Contact page" },
  { value: "CollectionPage", label: "Collection page (lists other pages)" },
  { value: "Article", label: "Article / blog post" },
  { value: "none", label: "None" },
] as const;

export const META_TITLE_MAX = 60;
export const META_DESCRIPTION_MAX = 160;
