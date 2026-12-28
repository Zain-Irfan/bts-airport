import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { InlineText } from "@/components/cms/rich-text";
import type { Faq } from "@/lib/cms/types";

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {items.map((item, i) => (
        <AccordionItem key={i} value={`faq-${i}`}>
          <AccordionTrigger>{item.q}</AccordionTrigger>
          <AccordionContent><InlineText text={item.a} /></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
