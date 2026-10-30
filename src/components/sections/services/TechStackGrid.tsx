import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import type { ServiceTech } from '@/content/services';
import { serviceTemplate } from '@/content/services';
import { icons } from '@/lib/icons';

interface TechStackGridProps {
  stack: readonly ServiceTech[];
}

// §3.3 item 4: icon grid.
export function TechStackGrid({ stack }: TechStackGridProps) {
  const { eyebrow, title } = serviceTemplate.stack;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stack.map((tech) => {
          const Icon = icons[tech.icon];
          return (
            <li
              key={tech.name}
              className="flex flex-col items-start gap-6 rounded-xl border border-border bg-surface/40 p-5"
            >
              <Icon className="size-5 text-fg-muted" aria-hidden="true" />
              <span className="font-heading font-medium tracking-tight">{tech.name}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
