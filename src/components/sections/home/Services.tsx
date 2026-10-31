import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Stagger } from '@/components/motion/Stagger';
import { StaggerItem } from '@/components/motion/StaggerItem';
import { TiltCard } from '@/components/motion/TiltCard';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import { services } from '@/content/services';
import { icons } from '@/lib/icons';

// §3.2 section 3: cards stagger in when the grid enters view (Motion) and tilt toward the pointer.
export function Services() {
  const { eyebrow, title, description, linkLabel } = home.services;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} />
      <Stagger className="mt-14 grid gap-4 md:grid-cols-3 md:gap-6">
        {services.map((service, index) => {
          const Icon = icons[service.icon];
          return (
            <StaggerItem key={service.slug}>
              <TiltCard>
                <Link
                  href={`/services/${service.slug}`}
                  className="group relative flex h-full flex-col rounded-2xl border border-border bg-surface/40 p-7 transition-colors hover:border-brand/50 hover:bg-surface md:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-bg text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-fg-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-10 font-heading text-2xl font-semibold tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-3 flex-1 text-pretty text-fg-muted">{service.summary}</p>
                  <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-fg">
                    {linkLabel}
                    <ArrowUpRightIcon
                      className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}
