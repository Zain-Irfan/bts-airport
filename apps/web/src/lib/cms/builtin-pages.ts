// Registry of the pages that exist in code, with their default SEO values and editable wording.
// The database only stores what an admin changed (see the Page model).
import { airportContent } from "@/app/airport-transfers/airport-content";
import { serviceContent } from "@/app/services/service-content";
import {
  bookingAppFaqs,
  fareCalculatorFaqs,
  homeFaqs,
  hotelFaqs,
  serviceFaqs,
  stationFaqs,
} from "@/lib/cms/default-faqs";
import { defaultTexts } from "@/lib/cms/default-texts";
import type { Faq, TextField } from "@/lib/cms/types";

export type BuiltinPage = {
  /** The route in src/app — also the page's default address */
  path: string;
  name: string;
  title: string;
  /** Use `title` as it is, without the site-wide title format */
  absoluteTitle?: boolean;
  description: string;
  h1: string;
  breadcrumb: string;
  schemaType: string;
  /** Default canonical when it is not the page itself */
  canonical?: string;
  faqs?: Faq[];
  texts: TextField[];
};

const paragraphs = (key: string, label: string, value: string[]): TextField => ({
  key,
  label,
  kind: "paragraphs",
  value: value.join("\n\n"),
});
const heading = (key: string, label: string, value: string): TextField => ({ key, label, kind: "heading", value });
const paragraph = (key: string, label: string, value: string): TextField => ({ key, label, kind: "paragraph", value });

const airportMeta: Record<keyof typeof airportContent, string> = {
  heathrow:
    "Fixed-price Heathrow taxi transfers to and from every terminal, with flight monitoring, free waiting time and meet & greet.",
  gatwick:
    "Fixed-price Gatwick taxi transfers for North and South Terminal, with flight monitoring, free waiting time and meet & greet.",
  luton:
    "Pre-book fixed-price Luton Airport taxi transfers for early flights and late arrivals, with flight monitoring and free waiting time.",
  stansted:
    "Reliable, fixed-price Stansted Airport transfers to and from London, with flight monitoring, free waiting time and meet & greet.",
  "london-city":
    "Fast, fixed-price London City Airport transfers for business and leisure travellers, with flight monitoring and professional drivers.",
  southend:
    "Pre-book fixed-price Southend Airport taxi transfers to and from London, with flight monitoring and professional drivers.",
};

const airportPages: BuiltinPage[] = Object.entries(airportContent).map(([slug, c]) => ({
  path: `/airport-transfers/${slug}`,
  name: `${c.airportName} Airport Transfers`,
  title: `${c.airportName} Airport Transfers`,
  description: airportMeta[slug as keyof typeof airportContent],
  h1: `Book your ${c.airportName} airport transfer`,
  breadcrumb: c.airportName,
  schemaType: "TaxiService",
  faqs: c.faqs,
  texts: [
    paragraph("subtitle", "Introduction under the H1", c.subtitle),
    heading("introHeading", "Section 1 heading", `A smooth ${c.airportName} transfer, anywhere in London`),
    paragraphs("intro", "Section 1 text", c.intro),
    heading("reliableHeading", "Section 2 heading", `${c.airportName} airport taxis built around your journey`),
    paragraphs("reliable", "Section 2 text", c.reliable),
    heading("interAirportHeading", "Section 3 heading", `Moving from ${c.airportName} to another airport?`),
    paragraphs("interAirport", "Section 3 text", c.interAirport),
    heading("gatewayHeading", "Section 4 heading", `MRM Executive Voyage: your gateway to ${c.airportName}`),
    paragraphs("gateway", "Section 4 text", c.gateway),
  ],
}));

const serviceTexts = (c: (typeof serviceContent)[keyof typeof serviceContent]): TextField[] => [
  paragraph("subtitle", "Introduction under the H1", c.subtitle),
  heading("section1", "Section 1 heading", c.section1),
  paragraphs("section1Paragraphs", "Section 1 text", [...c.section1Paragraphs]),
  heading("section2", "Section 2 heading", c.section2),
  paragraphs("section2Paragraphs", "Section 2 text", [...c.section2Paragraphs]),
  heading("section3", "Section 3 heading", c.section3),
  paragraphs("section3Paragraphs", "Section 3 text", [...c.section3Paragraphs]),
  heading("gatewayHeading", "Section 4 heading", c.gatewayHeading),
  paragraphs("gatewayParagraphs", "Section 4 text", [...c.gatewayParagraphs]),
  heading("benefitsTitle", "Benefits heading", c.benefitsTitle),
  ...c.benefitsItems.flatMap((item, i) => [
    heading(`benefit${i + 1}Title`, `Benefit ${i + 1} heading`, item.title),
    paragraph(`benefit${i + 1}Text`, `Benefit ${i + 1} text`, item.desc),
  ]),
];

const servicePage = (
  slug: keyof typeof serviceContent,
  extra: Partial<BuiltinPage> = {},
): BuiltinPage => {
  const c = serviceContent[slug];
  return {
    path: `/services/${slug}`,
    name: c.title,
    title: c.title,
    description: c.subtitle,
    h1: c.hero,
    breadcrumb: c.title,
    schemaType: "TaxiService",
    faqs: serviceFaqs,
    texts: serviceTexts(c),
    ...extra,
  };
};

const page = (path: string, p: Omit<BuiltinPage, "path" | "texts">): BuiltinPage => ({
  ...p,
  path,
  texts: defaultTexts[path] ?? [],
});

export const BUILTIN_PAGES: BuiltinPage[] = [
  page("/", {
    name: "Home",
    title: "MRM Executive Voyage | London Airport Transfers & Chauffeur Service",
    absoluteTitle: true,
    description:
      "Pre-book fixed-price London airport transfers and chauffeur journeys 24/7. Flight monitoring, free waiting time and licensed, professional drivers.",
    h1: "MRM Taxi anytime you need.",
    breadcrumb: "Home",
    schemaType: "WebPage",
    faqs: homeFaqs,
  }),
  page("/airport-transfers", {
    name: "Airport Transfers",
    title: "London Airport Transfers",
    description:
      "Pre-book fixed-price transfers to and from Heathrow, Gatwick, Stansted, Luton, London City and Southend airports, available 24/7.",
    h1: "Pre-book a reliable transfer to every London airport",
    breadcrumb: "Airport Transfers",
    schemaType: "CollectionPage",
  }),
  ...airportPages,
  page("/services", {
    name: "Services",
    title: "Our Services",
    description:
      "Airport transfers, business travel, chauffeur and A-to-B taxi services across London, all at fixed prices with licensed drivers.",
    h1: "Built for every London journey",
    breadcrumb: "Services",
    schemaType: "CollectionPage",
  }),
  servicePage("a-to-b-taxi"),
  servicePage("business-taxi-services", {
    description:
      "Reliable business taxis and corporate transfers across London, with fixed pricing, professional drivers and account options.",
  }),
  servicePage("dial-a-cab"),
  servicePage("a-to-b-taxi", {
    path: "/taxi-quote",
    name: "Taxi Quote",
    title: "Get a Taxi Quote",
    breadcrumb: "Taxi Quote",
    description:
      "Get a fixed-price quote for a point-to-point taxi anywhere in London, with reliable, licensed drivers available 24/7.",
    canonical: "/services/a-to-b-taxi",
  }),
  page("/london-taxi", {
    name: "London Taxi",
    title: "London Taxi Services",
    description:
      "Pre-booked London taxis at fixed prices for airport runs, business travel and city journeys, with licensed drivers 24/7.",
    h1: "London Taxi Services for your journey",
    breadcrumb: "London Taxi",
    schemaType: "TaxiService",
  }),
  page("/london-hotel-transfers", {
    name: "London Hotel Transfers",
    title: "London Hotel Transfers",
    description:
      "Comfortable, fixed-price transfers between London hotels, airports and stations, with professional drivers available 24/7.",
    h1: "Seamless hotel transfers across London",
    breadcrumb: "Hotel Transfers",
    schemaType: "TaxiService",
    faqs: hotelFaqs,
  }),
  page("/london-station-taxi", {
    name: "London Station Taxi",
    title: "London Station Taxi",
    description:
      "Pre-book a fixed-price taxi to or from any London railway station, with a professional driver ready when you arrive.",
    h1: "Your ride from any London station, made easy",
    breadcrumb: "Station Taxi",
    schemaType: "TaxiService",
    faqs: stationFaqs,
  }),
  page("/taxi-fare-calculator", {
    name: "Taxi Fare Calculator",
    title: "Taxi Fare Calculator",
    description:
      "Get an instant fixed-price fare for any London journey or airport transfer, with taxes and tolls included and no hidden fees.",
    h1: "Smarter quotes for every London journey",
    breadcrumb: "Fare Calculator",
    schemaType: "WebPage",
    faqs: fareCalculatorFaqs,
  }),
  page("/taxi-booking-app", {
    name: "Taxi Booking App",
    title: "Taxi Booking App",
    description:
      "Book London airport transfers and taxis in seconds with the MRM Executive Voyage app: instant quotes and all your bookings in one place.",
    h1: "Travel smarter with the trusted MRM Executive Voyage taxi app",
    breadcrumb: "Booking App",
    schemaType: "WebPage",
    faqs: bookingAppFaqs,
  }),
  page("/about-us", {
    name: "About Us",
    title: "About Us",
    description:
      "Meet MRM Executive Voyage: a licensed, fully insured London airport transfer and chauffeur service with fixed fares and professional drivers.",
    h1: "Trusted London transfers, built around you",
    breadcrumb: "About Us",
    schemaType: "AboutPage",
  }),
  page("/help-and-support", {
    name: "Help & Support",
    title: "Help & Support",
    description:
      "Questions about a booking? Contact MRM Executive Voyage 24/7 by phone, WhatsApp or email, and find answers to common questions.",
    h1: "We're here, around the clock",
    breadcrumb: "Help & Support",
    schemaType: "ContactPage",
  }),
  page("/drive-with-us", {
    name: "Drive With Us",
    title: "Drive With Us",
    description:
      "Join MRM Executive Voyage as a licensed driver. Apply online for regular airport transfer and chauffeur work across London.",
    h1: "Come Drive With MRM Executive Voyage",
    breadcrumb: "Drive With Us",
    schemaType: "WebPage",
  }),
  page("/privacy-policy", {
    name: "Privacy Policy",
    title: "Privacy Policy",
    description:
      "How MRM Executive Voyage collects, uses and protects your personal information when you book with us.",
    h1: "Privacy Policy",
    breadcrumb: "Privacy Policy",
    schemaType: "WebPage",
  }),
  page("/terms-and-conditions", {
    name: "Terms & Conditions",
    title: "Terms & Conditions",
    description:
      "The terms that apply to bookings, payments, cancellations and journeys with MRM Executive Voyage.",
    h1: "Terms & Conditions",
    breadcrumb: "Terms & Conditions",
    schemaType: "WebPage",
  }),
];

const byPath = new Map(BUILTIN_PAGES.map((p) => [p.path, p]));

export function getBuiltinDefinition(path: string): BuiltinPage {
  const def = byPath.get(path);
  if (!def) throw new Error(`No built-in page registered for ${path}`);
  return def;
}

export const findBuiltinDefinition = (path: string | null) => (path ? byPath.get(path) : undefined);
