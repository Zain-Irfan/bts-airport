import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { FaqList } from "@/components/cms/FaqList";
import { ResponsiveImage } from "@/components/cms/ResponsiveImage";
import { InlineText, RichText } from "@/components/cms/rich-text";
import type { Section } from "@/lib/cms/types";

/** Renders the sections an admin added to a page, in their order. */
export function SectionList({ sections }: { sections: Section[] }) {
  return sections.map((section, i) => (
    <section
      key={section.id}
      className={`py-14 md:py-20 ${i % 2 ? "border-y border-border bg-surface" : "bg-background"}`}
    >
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl">
          {section.heading && (
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{section.heading}</h2>
          )}
          <SectionBody section={section} />
        </div>
      </div>
    </section>
  ));
}

function SectionBody({ section }: { section: Section }) {
  switch (section.type) {
    case "text":
      return <RichText text={section.body} />;

    case "image":
      if (!section.image) return null;
      return (
        <figure>
          <ResponsiveImage image={section.image} mobile={section.mobileImage} alt={section.alt} />
          {section.caption && (
            <figcaption className="mt-3 text-center text-sm text-muted-foreground">{section.caption}</figcaption>
          )}
        </figure>
      );

    case "fares":
      return (
        <>
          {section.intro && <div className="mb-6"><RichText text={section.intro} /></div>}
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead className="bg-navy text-white">
                <tr>
                  {section.columns.map((c, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {section.rows.map((row, r) => (
                  <tr key={r}>
                    {section.columns.map((_, c) =>
                      c === 0 ? (
                        <th key={c} scope="row" className="px-4 py-3 font-medium text-foreground">{row[c]}</th>
                      ) : (
                        <td key={c} className="px-4 py-3 text-body">{row[c]}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {section.note && <p className="mt-3 text-sm text-muted-foreground"><InlineText text={section.note} /></p>}
        </>
      );

    case "reviews":
      return (
        <div className="grid gap-5 md:grid-cols-2">
          {section.items.map((review, i) => (
            <figure key={i} className="BTS-card flex flex-col p-6">
              <div className="mb-3 flex" role="img" aria-label={`${review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={`h-4 w-4 ${n <= review.rating ? "fill-gold text-gold" : "text-border-strong"}`} />
                ))}
              </div>
              <blockquote className="flex-1 text-[15px] leading-relaxed text-body">{review.text}</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-foreground">
                {review.name}
                {review.source && <span className="font-normal text-muted-foreground"> · {review.source}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      );

    case "faqs":
      return <FaqList items={section.items} />;

    case "button": {
      const className =
        "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-gold px-7 text-sm font-bold text-gold-foreground transition-colors hover:bg-gold-hover";
      const newTab = section.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};
      return (
        <div className="space-y-6">
          {section.text && <RichText text={section.text} />}
          <Link href={section.url} className={className} {...newTab}>
            {section.label}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      );
    }
  }
}
