import { CheckCircle2, Apple } from "lucide-react";
import { FaWhatsapp, FaGooglePlay } from "react-icons/fa";
import { FullFooterSection } from "@/components/FullFooterSection";
import { SiteTopHeader } from "@/components/layout/SiteTopHeader";
import { PageBreadcrumbs, PageExtras } from "@/components/cms/PageParts";
import { InlineText } from "@/components/cms/rich-text";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { getSiteSettings } from "@/lib/site-settings";
import { FaqList } from "@/components/cms/FaqList";

export const generateMetadata = () => builtinMetadata("/taxi-booking-app");

const featureItems = [
  "Book your taxi in seconds with easy pickup and dropoff setup.",
  "Get transparent fixed fares before confirming your ride.",
  "Track your driver in real time with live journey updates.",
  "Manage upcoming and past bookings in one app dashboard.",
  "Save frequent destinations for faster repeat bookings.",
  "Receive instant alerts for driver arrival and trip status.",
];

const howItWorks = [
  "Download the MRM Executive Voyage Taxi App from your preferred app store.",
  "Create your account and verify your mobile number securely.",
  "Enter pickup and destination details to get an instant quote.",
  "Choose your vehicle type and confirm the booking.",
  "Track your assigned driver and enjoy a smooth journey.",
];

export default async function TaxiBookingAppPage() {
  const page = await getBuiltinPage("/taxi-booking-app");
  const { texts } = page;
  const { whatsapp } = await getSiteSettings();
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
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <span className="BTS-pill">MRM Executive Voyage app</span>
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {page.customH1 ?? "Travel smarter with the trusted MRM Executive Voyage taxi app"}
              </h1>
              <p className="max-w-xl text-[15px] leading-relaxed text-body"><InlineText text={texts["book-rides-track-drivers-live-and"]} /></p>
              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href="#"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-gold bg-gold hover:bg-gold-hover px-6 text-sm font-semibold text-gold-foreground shadow-sm transition hover:-translate-y-[1px]"
                >
                  <Apple className="h-4 w-4" />
                  App Store
                </a>
                <a
                  href="#"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-[1px] hover:border-gold/50"
                >
                  <FaGooglePlay className="h-4 w-4" />
                  Google Play
                </a>
              </div>
            </div>
            <div className="relative flex justify-center">
              <div className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted blur-3xl opacity-50"></div>
              <img
                src="/app-mockup.jpg"
                alt="MRM Executive Voyage app preview"
                className="relative z-10 h-[420px] w-[230px] rounded-[2.5rem] border-[8px] border-border object-cover shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="BTS-section-charcoal relative py-20 md:py-28">
        <div className="container mx-auto grid items-center gap-12 px-4 md:grid-cols-2">
          <div className="BTS-purple-glow relative h-[420px] overflow-hidden rounded-2xl">
            <img
              src="/app-mockup.jpg"
              alt="Taxi booking app features"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,20,39,0.70)_100%)]" />
          </div>
          <div className="space-y-6">
            <span className="BTS-pill">Features</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["engineered-for-executive-travel"]}</h2>
            <ul className="space-y-3.5">
              {featureItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-body">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-ink" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="BTS-section-onyx relative py-20 md:py-28">
        <div className="container mx-auto grid items-center gap-12 px-4 md:grid-cols-2">
          <div className="space-y-6">
            <span className="BTS-pill">How it works</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["from-download-to-door-to-door"]}</h2>
            <ol className="space-y-4">
              {howItWorks.map((item, index) => (
                <li
                  key={item}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4"
                >
                  <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full border border-gold/50 bg-card text-xs font-bold text-gold-ink shadow-sm">
                    {index + 1}
                  </span>
                  <p className="text-[15px] leading-relaxed text-body">{item}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="BTS-purple-glow relative h-[420px] overflow-hidden rounded-2xl">
            <img
              src="/app-mockup.jpg"
              alt="How the MRM Executive Voyage app works"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,20,39,0.70)_100%)]" />
          </div>
        </div>
      </section>

      {/* Sub-section */}
      <section className="BTS-section-charcoal relative py-20 md:py-28">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <span className="BTS-pill">Always reliable</span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{texts["one-app-for-every-london-journey"]}</h2>
          <div className="BTS-divider mx-auto mt-6 w-24" />
          <p className="mt-6 text-[15px] leading-relaxed text-body"><InlineText text={texts["the-mrm-executive-voyage-app-gives"]} /></p>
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
