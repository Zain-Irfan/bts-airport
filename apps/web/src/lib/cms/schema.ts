// Structured data (schema.org JSON-LD), filled in from the page's own fields.
import type { ResolvedPage } from "@/lib/cms/pages";
import { getSiteUrl } from "@/lib/cms/site-url";
import type { SiteSettings } from "@/lib/cms/site-config";
import { WEEK_DAYS, type Faq } from "@/lib/cms/types";
import { plainText } from "@/lib/cms/plain-text";

type Node = Record<string, unknown>;

const absolute = (url: string) => (url.startsWith("/") ? `${getSiteUrl()}${url}` : url);

function businessNode(site: SiteSettings): Node {
  const base = getSiteUrl();
  const { street, city, postcode } = site.address;
  const days = site.hours.always
    ? [{ dayOfWeek: [...WEEK_DAYS], opens: "00:00", closes: "23:59" }]
    : site.hours.days.flatMap((d, i) => (d.closed ? [] : [{ dayOfWeek: WEEK_DAYS[i], opens: d.open, closes: d.close }]));
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    "@type": "LocalBusiness",
    "@id": `${base}/#business`,
    name: site.businessName,
    url: `${base}/`,
    logo: absolute(site.logoUrl),
    image: absolute(site.logoUrl),
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: city,
      postalCode: postcode,
      addressCountry: "GB",
    },
    areaServed: { "@type": "City", name: "London" },
    openingHoursSpecification: days.map((d) => ({ "@type": "OpeningHoursSpecification", ...d })),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

function pageNode(page: ResolvedPage): Node | null {
  if (page.schemaType === "none") return null;
  const business = { "@id": `${getSiteUrl()}/#business` };
  const common: Node = {
    "@type": page.schemaType,
    "@id": `${page.canonical}#page`,
    url: page.canonical,
    name: page.h1,
    description: page.description,
    ...(page.shareImage ? { image: absolute(page.shareImage) } : {}),
  };
  switch (page.schemaType) {
    case "TaxiService":
    case "Service":
      return { ...common, provider: business, areaServed: { "@type": "City", name: "London" } };
    case "Article":
      return {
        ...common,
        headline: page.h1,
        author: business,
        publisher: business,
        datePublished: page.createdAt?.toISOString(),
        dateModified: page.updatedAt?.toISOString(),
        mainEntityOfPage: page.canonical,
      };
    default:
      return { ...common, name: page.title, about: business, inLanguage: "en-GB" };
  }
}

/** Every FAQ shown on the page: the page's own list plus any FAQ sections. */
function visibleFaqs(page: ResolvedPage, sectionsOnly: boolean): Faq[] {
  const fromSections = page.content.sections.flatMap((s) => (s.type === "faqs" ? s.items : []));
  return [...(sectionsOnly ? [] : page.faqs), ...fromSections].filter((f) => f.q && f.a);
}

export function buildJsonLd(page: ResolvedPage, site: SiteSettings, { sectionsOnly = false } = {}): Node {
  const base = getSiteUrl();
  const graph: Node[] = [businessNode(site)];
  if (page.path === "/") {
    graph.push({
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: site.businessName,
      publisher: { "@id": `${base}/#business` },
    });
  }
  const own = pageNode(page);
  if (own) graph.push(own);
  if (page.breadcrumbs.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: page.breadcrumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.label,
        item: `${base}${c.path}`,
      })),
    });
  }
  const faqs = visibleFaqs(page, sectionsOnly);
  if (faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Safe to place inside a <script> tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
