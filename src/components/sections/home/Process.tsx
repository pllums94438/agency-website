import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import { process } from '@/content/process';
import { icons } from '@/lib/icons';

// §3.2 section 4. Static numbered grid; the pinned, scroll-advanced version is Phase 4.
export function Process() {
  const { eyebrow, title, description } = home.process;

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="container-page py-24 md:py-32">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, index) => {
            const Icon = icons[step.icon];
            return (
              <li key={step.title} className="flex flex-col bg-bg p-7 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm text-brand">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  <Icon className="size-5 text-fg-muted" aria-hidden="true" />
                </div>
                <h3 className="mt-8 font-heading text-2xl font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-3 text-pretty text-fg-muted">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
