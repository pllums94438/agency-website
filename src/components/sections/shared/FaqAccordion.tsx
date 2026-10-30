import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { ServiceFaq } from '@/content/services';

interface FaqAccordionProps {
  eyebrow: string;
  title: string;
  items: readonly ServiceFaq[];
}

// §3.3 item 7. The radix accordion is the client leaf; this wrapper stays a Server Component.
export function FaqAccordion({ eyebrow, title, items }: FaqAccordionProps) {
  return (
    <section className="container-page grid gap-10 py-24 md:py-32 lg:grid-cols-12">
      <SectionHeading eyebrow={eyebrow} title={title} className="lg:col-span-4" />
      <Accordion type="single" collapsible className="lg:col-span-8">
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question} className="border-border">
            <AccordionTrigger className="py-6 font-heading text-lg font-medium tracking-tight hover:no-underline md:text-xl">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-6 text-base text-pretty text-fg-muted">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
