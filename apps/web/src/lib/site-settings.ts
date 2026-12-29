// Server-only: reads the `settings` table. Client components get these values from SiteSettingsProvider.
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_COOKIE,
  DEFAULT_ROBOTS,
  DEFAULT_SHARE_IMAGE,
  DEFAULT_SITE_SETTINGS as D,
  DEFAULT_TITLE_FORMAT,
  type SiteSettings,
  type TrackingSettings,
} from "@/lib/cms/site-config";

export type { SiteSettings };

export type SeoSettings = {
  titleFormat: string;
  shareImage: string;
  googleVerification: string;
  bingVerification: string;
  robotsTxt: string;
  tracking: TrackingSettings;
};

const loadSettings = cache(async (): Promise<Record<string, string>> => {
  try {
    const rows = await prisma.setting.findMany();
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  } catch {
    return {};
  }
});

function json<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const s = await loadSettings();
  return {
    whatsapp: s.whatsapp_number?.trim() || D.whatsapp,
    phone: s.contact_phone?.trim() || D.phone,
    email: s.contact_email?.trim() || D.email,
    businessName: s.business_name?.trim() || D.businessName,
    logoUrl: s.logo_url?.trim() || D.logoUrl,
    address: json(s.business_address, D.address),
    hours: json(s.business_hours, D.hours),
    social: json(s.social_links, D.social),
    header: json(s.menu_header, D.header),
    footer: json(s.menu_footer, D.footer),
  };
}

export async function getSeoSettings(): Promise<SeoSettings> {
  const s = await loadSettings();
  return {
    titleFormat: s.title_format?.trim() || DEFAULT_TITLE_FORMAT,
    shareImage: s.default_share_image?.trim() || DEFAULT_SHARE_IMAGE,
    googleVerification: s.google_verification?.trim() || "",
    bingVerification: s.bing_verification?.trim() || "",
    robotsTxt: s.robots_txt?.trim() || DEFAULT_ROBOTS,
    tracking: {
      gtmId: s.gtm_id?.trim() || "",
      ga4Id: s.ga4_id?.trim() || "",
      customHead: s.custom_head_code || "",
      customBody: s.custom_body_code || "",
      customNeedsConsent: s.custom_code_needs_consent !== "false",
      cookie: {
        title: s.cookie_title?.trim() || DEFAULT_COOKIE.title,
        text: s.cookie_text?.trim() || DEFAULT_COOKIE.text,
        accept: s.cookie_accept?.trim() || DEFAULT_COOKIE.accept,
        reject: s.cookie_reject?.trim() || DEFAULT_COOKIE.reject,
      },
    },
  };
}
