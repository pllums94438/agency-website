import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import type { Service } from '@/content/services';
import { serviceTemplate } from '@/content/services';
import { icons } from '@/lib/icons';

interface DeliverablesProps {
  deliverables: Service['deliverables'];
}

// §3.3 item 3: feature grid.
export function Deliverables({ deliverables }: DeliverablesProps) {
  const { eyebrow, title } = serviceTemplate.deliverables;

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="container-page py-24 md:py-32">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {deliverables.map((item) => {
            const Icon = icons[item.icon];
            return (
              <li key={item.title} className="rounded-2xl border border-border bg-bg p-7">
                <Icon className="size-5 text-brand" aria-hidden="true" />
                <h3 className="mt-6 font-heading text-xl font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-pretty text-fg-muted">{item.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
