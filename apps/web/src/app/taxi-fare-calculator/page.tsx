import Link from "next/link";
import {
  BadgeDollarSign,
  Briefcase,
  CarFront,
  Clock3,
  Phone,
  Plane,
  ShieldCheck,
  Star,
  ThumbsUp,
  Users,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { FullFooterSection } from "@/components/FullFooterSection";
import { HomeBookingForm } from "@/components/forms/HomeBookingForm";
import { SiteTopHeader } from "@/components/layout/SiteTopHeader";
import { PageBreadcrumbs, PageExtras } from "@/components/cms/PageParts";
import { InlineText } from "@/components/cms/rich-text";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/site-settings";
import { FaqList } from "@/components/cms/FaqList";

export const generateMetadata = () => builtinMetadata("/taxi-fare-calculator");

const featureRow = [
  {
    title: "Get the Best Quotes",
    desc: "Compare routes and lock a fair fixed fare before you travel.",
    icon: BadgeDollarSign,
  },
  {
    title: "No Hidden Charges",
    desc: "Transparent pricing with a clear breakdown at booking.",
    icon: ShieldCheck,
  },
  {
    title: "Professional Drivers",
    desc: "Licensed, experienced drivers for every journey.",
    icon: Users,
  },
  {
    title: "24/7 Support",
    desc: "Round-the-clock help for bookings and trip updates.",
    icon: Clock3,
  },
];

const fleet = [
  { name: "Saloon", pax: 4, hand: 1, lug: 2, img: "/images/saloon.jpeg" },
  { name: "MPV", pax: 6, hand: 3, lug: 4, img: "/images/vehicle-vclass-8seater.jpg" },
  { name: "Executive", pax: 4, hand: 1, lug: 1, img: "/images/vehicle-sclass-new.jpg" },
  { name: "8 Seater", pax: 8, hand: 4, lug: 6, img: "/images/vehicle-transit.jpg" },
];

const valueProps = [
  {
    title: "Punctuality Guaranteed",
    desc: "Intelligent dispatch and live tracking keep every pickup on time.",
    icon: Plane,
  },
  {
    title: "Why Pre-Book in Advance?",
    desc: "Lock in your fare and ride at a guaranteed fixed rate. No surprises.",
    icon: CarFront,
  },
  {
    title: "Why Choose Us",
    desc: "Licensed drivers, road-ready cars, and elevated service standards.",
    icon: ThumbsUp,
  },
  {
    title: "Transparent Pricing",
    desc: "Best rates inclusive of local taxes, tolls, parking, and VAT.",
    icon: BadgeDollarSign,
  },
];

export default async function TaxiFareCalculatorPage() {
  const page = await getBuiltinPage("/taxi-fare-calculator");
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
        <div className="container mx-auto px-4">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-sm shadow-sm backdrop-blur">
                <Star className="mr-2 h-4 w-4 fill-gold text-gold-ink" />
                <span className="font-semibold text-foreground">4.9</span>
                <span className="mx-2 text-muted-foreground/60">|</span>
                <span className="text-body">1538+ Google reviews</span>
              </div>
              <span className="BTS-pill">Fare calculator</span>
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {page.customH1 ?? "Smarter quotes for every London journey"}
              </h1>
              <p className="max-w-xl text-[15px] leading-relaxed text-body"><InlineText text={texts["enter-your-route-for-an-instant"]} /></p>
              <div className="flex items-center gap-2 pt-1 text-sm text-gold-ink">
                <Phone className="h-4 w-4" />
                {phone}
              </div>
            </div>
            <div id="quote">
              <HomeBookingForm />
            </div>
          </div>
        </div>
      </section>

      {/* Feature row */}
      <section className="BTS-section-charcoal relative py-20 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featureRow.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col items-center text-center">
                  <div className="BTS-icon-halo mb-4 h-14 w-14">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fleet */}
      <section className="BTS-section-onyx relative py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="BTS-pill">Choose a vehicle</span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["select-the-right-car-for-your"]}</h2>
            <div className="BTS-divider mx-auto mt-6 w-24" />
            <p className="mt-6 text-[15px] leading-relaxed text-body"><InlineText text={texts["every-option-shows-passenger-and-luggage"]} /></p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {fleet.map((v) => (
              <div key={v.name} className="BTS-vehicle-card group">
                <div className="BTS-vehicle-media relative h-40">
                  <img src={v.img} alt={v.name} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-3 p-5">
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">{v.name}</h3>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" /> {v.pax}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4" /> {v.hand}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4" /> {v.lug}
                    </span>
                  </div>
                  <Button asChild className="w-full cursor-pointer">
                    <Link href="/#quote" className="cursor-pointer">
                      Book Now
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Side image story 1 */}
      <section className="BTS-section-charcoal relative py-20 md:py-24">
        <div className="container mx-auto grid items-center gap-12 px-4 md:grid-cols-2">
          <div className="BTS-purple-glow relative h-[320px] overflow-hidden rounded-2xl">
            <img
              src="/images/luxury-car-interior.jpg"
              alt="Compare taxi fares"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,20,39,0.70)_100%)]" />
          </div>
          <div className="space-y-5">
            <span className="BTS-pill">Compare &amp; save</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">{texts["compare-taxi-fares-save-money"]}</h2>
            <p className="text-[15px] leading-relaxed text-body"><InlineText text={texts["use-our-calculator-to-understand-your"]} /></p>
          </div>
        </div>
      </section>

      {/* Side image story 2 */}
      <section className="BTS-section-onyx relative py-24 md:py-32">
        <div className="container mx-auto grid items-center gap-12 px-4 md:grid-cols-2">
          <div className="order-2 space-y-5 md:order-1">
            <span className="BTS-pill">No surprises</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">{texts["transparent-pricing"]}</h2>
            <p className="text-[15px] leading-relaxed text-body"><InlineText text={texts["your-quote-reflects-the-journey-you"]} /></p>
          </div>
          <div className="BTS-purple-glow relative order-1 h-[320px] overflow-hidden rounded-2xl md:order-2">
            <img
              src="/images/heathrow-exterior.jpg"
              alt="Airport transfer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,20,39,0.70)_100%)]" />
          </div>
        </div>
      </section>

      {/* Side image story 3 */}
      <section className="BTS-section-charcoal relative py-20 md:py-24">
        <div className="container mx-auto grid items-center gap-12 px-4 md:grid-cols-2">
          <div className="BTS-purple-glow relative h-[320px] overflow-hidden rounded-2xl">
            <img
              src="/app-mockup.jpg"
              alt="Book in seconds"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,20,39,0.70)_100%)]" />
          </div>
          <div className="space-y-5">
            <span className="BTS-pill">Fast booking</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">{texts["book-your-ride-in-seconds"]}</h2>
            <p className="text-[15px] leading-relaxed text-body"><InlineText text={texts["once-you-re-happy-with-the"]} /></p>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="BTS-section-onyx relative py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="BTS-pill">Why MRM Executive Voyage</span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["built-around-your-london-journey"]}</h2>
            <div className="BTS-divider mx-auto mt-6 w-24" />
          </div>
          <div className="mx-auto grid max-w-5xl gap-x-14 gap-y-12 md:grid-cols-2">
            {valueProps.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="text-center">
                  <div className="BTS-icon-halo mx-auto mb-5 h-14 w-14">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-relaxed text-body">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="BTS-section-charcoal relative py-24 md:py-32">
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
