import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import type { ServiceItem } from '@/content/services';
import { serviceTemplate } from '@/content/services';

interface ServiceProcessProps {
  steps: readonly ServiceItem[];
}

// §3.3 item 5: process specific to this service.
export function ServiceProcess({ steps }: ServiceProcessProps) {
  const { eyebrow, title } = serviceTemplate.process;

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="container-page py-24 md:py-32">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-border pt-6">
              <span className="font-mono text-sm text-brand">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 font-heading text-xl font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-pretty text-fg-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
