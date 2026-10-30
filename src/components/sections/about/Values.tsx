import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { about } from '@/content/about';
import { icons } from '@/lib/icons';

export function Values() {
  const { eyebrow, title, items } = about.values;

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="container-page py-24 md:py-32">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 md:gap-6">
          {items.map((value) => {
            const Icon = icons[value.icon];
            return (
              <li key={value.title} className="rounded-2xl border border-border bg-bg p-7 md:p-8">
                <Icon className="size-5 text-brand" aria-hidden="true" />
                <h3 className="mt-6 font-heading text-2xl font-semibold tracking-tight">
                  {value.title}
                </h3>
                <p className="mt-2 text-pretty text-fg-muted">{value.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
