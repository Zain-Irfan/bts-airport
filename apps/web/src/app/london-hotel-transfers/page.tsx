import { Phone, ShieldCheck, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { FullFooterSection } from "@/components/FullFooterSection";
import { HomeBookingForm } from "@/components/forms/HomeBookingForm";
import { SiteTopHeader } from "@/components/layout/SiteTopHeader";
import { PageBreadcrumbs, PageExtras } from "@/components/cms/PageParts";
import { InlineText } from "@/components/cms/rich-text";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { getSiteSettings } from "@/lib/site-settings";
import { FaqList } from "@/components/cms/FaqList";

export const generateMetadata = () => builtinMetadata("/london-hotel-transfers");

const hotels = [
  { name: "The Savoy Hotel", image: "/images/hotel-chauffeur.jpg" },
  { name: "Millennium & Copthorne", image: "/images/executive-passenger.jpg" },
  { name: "Park Plaza Westminster", image: "/images/luxury-car-interior.jpg" },
  { name: "Royal Garden Hotel", image: "/images/heathrow-driver-loading.jpg" },
  { name: "Millennium Mayfair", image: "/images/gatwick-service.jpg" },
  { name: "Kensington Hotel", image: "/images/mpv-airport-boarding.jpg" },
  { name: "Claridge's", image: "/images/heathrow-terminal5-couple.jpg" },
  { name: "The Cumberland", image: "/images/heathrow-mpv-family.jpg" },
  { name: "The Savoy Taxi", image: "/images/british-airways-plane.jpg" },
  { name: "The Dorchester", image: "/images/hotel-chauffeur.jpg" },
];

export default async function LondonHotelTransfersPage() {
  const page = await getBuiltinPage("/london-hotel-transfers");
  const { texts } = page;
  const { whatsapp, phone } = await getSiteSettings();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href={`https://wa.me/${whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105 hover:bg-[#1ebe5d]"
      >
        <FaWhatsapp className="h-7 w-7" />
      </a>

      <SiteTopHeader />
      <PageBreadcrumbs page={page} />

      {/* Hero */}
      <section className="BTS-hero-ambient BTS-luxury-section-1 BTS-grid-bg relative overflow-hidden py-20 lg:py-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/hero-bg.jpg"
            alt=""
            aria-hidden
            className="BTS-media-cinematic absolute inset-0 h-full w-full object-cover opacity-[0.22] mix-blend-overlay"
          />
        </div>
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-sm shadow-sm backdrop-blur">
                <Star className="mr-2 h-4 w-4 fill-gold text-gold-ink" />
                <span className="font-semibold text-foreground">4.9</span>
                <span className="mx-2 text-muted-foreground/60">|</span>
                <span className="text-body">1538+ Google reviews</span>
              </div>
              <span className="BTS-pill">Hotel transfers</span>
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {page.customH1 ?? "Seamless hotel transfers across London"}
              </h1>
              <p className="max-w-xl text-[15px] leading-relaxed text-body"><InlineText text={texts["hotel-to-airport-airport-to-hotel"]} /></p>
              <div className="flex flex-col gap-3 text-sm text-gold-ink sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {phone}
                </div>
                <div className="hidden h-4 w-px bg-border sm:block" />
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  24/7 monitored journeys
                </div>
              </div>
            </div>
            <HomeBookingForm />
          </div>
        </div>
      </section>

      {/* Hotels grid */}
      <section className="BTS-section-charcoal relative py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <span className="BTS-pill">London hotels</span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["choose-your-hotel-for-seamless-transfers"]}</h2>
            <div className="BTS-divider mx-auto mt-6 w-24" />
            <p className="mt-6 text-[15px] leading-relaxed text-body"><InlineText text={texts["from-heathrow-to-gatwick-luton-stansted"]} /></p>
          </div>

          <div className="mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {hotels.map((hotel) => (
              <article key={hotel.name} className="BTS-vehicle-card group">
                <div className="BTS-vehicle-media relative aspect-[16/9]">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="px-3 py-3 text-center text-xs font-semibold tracking-tight text-foreground/90">
                  {hotel.name}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="BTS-section-onyx relative py-24 md:py-32">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="mb-12 text-center">
            <span className="BTS-pill">FAQs</span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["frequently-asked-questions"]}</h2>
            <div className="BTS-divider mx-auto mt-6 w-24" />
          </div>
          <FaqList items={page.faqs} />
        </div>
      </section>

      <PageExtras page={page} />
      <FullFooterSection />
    </div>
  );
}
