import { FaWhatsapp } from "react-icons/fa";
import { FullFooterSection } from "@/components/FullFooterSection";
import { HomeBookingForm } from "@/components/forms/HomeBookingForm";
import { SiteTopHeader } from "@/components/layout/SiteTopHeader";
import { PageBreadcrumbs, PageSchema } from "@/components/cms/PageParts";
import { RichText } from "@/components/cms/rich-text";
import { SectionList } from "@/components/cms/SectionList";
import { getSiteSettings } from "@/lib/site-settings";
import type { ResolvedPage } from "@/lib/cms/pages";

/** A page made only of admin sections: hero with H1, optional booking form, then the sections. */
export async function CmsPageView({ page }: { page: ResolvedPage }) {
  const { whatsapp } = await getSiteSettings();
  const { intro, showBookingForm, sections } = page.content;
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
      <main>
        <section id="quote" className="BTS-hero-ambient BTS-luxury-section-1 relative scroll-mt-20 py-16 lg:py-24">
          <div className="container relative z-10 mx-auto px-4">
            <div className={showBookingForm ? "grid gap-10 lg:grid-cols-2 lg:items-center" : "mx-auto max-w-4xl"}>
              <div className="space-y-6">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">{page.h1}</h1>
                {intro && <RichText text={intro} />}
              </div>
              {showBookingForm && <HomeBookingForm />}
            </div>
          </div>
        </section>
        <SectionList sections={sections} />
      </main>
      <PageSchema page={page} sectionsOnly />
      <FullFooterSection />
    </div>
  );
}
