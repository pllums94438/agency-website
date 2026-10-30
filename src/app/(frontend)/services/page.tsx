import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';

import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { services, serviceTemplate } from '@/content/services';
import { icons } from '@/lib/icons';
import { buildMetadata } from '@/lib/seo';

const { eyebrow, title, description } = serviceTemplate.overview;

export const generateMetadata = () =>
  buildMetadata({ title: eyebrow, description, path: '/services' });

export default function ServicesPage() {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <section className="container-page py-16 md:py-24">
        <ul className="flex flex-col gap-4 md:gap-6">
          {services.map((service, index) => {
            const Icon = icons[service.icon];
            return (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex flex-col rounded-2xl border border-border bg-surface/40 p-7 transition-colors hover:border-brand/50 hover:bg-surface md:p-10"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-bg text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-fg-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="mt-8 max-w-3xl">
                    <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
                      {service.title}
                    </h2>
                    <p className="mt-4 text-lg text-pretty text-fg-muted">{service.valueProp}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {service.deliverables.map((item) => (
                        <li
                          key={item.title}
                          className="rounded-full border border-border px-3 py-1 text-xs text-fg-muted"
                        >
                          {item.title}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium">
                      {serviceTemplate.overview.linkLabel}
                      <ArrowUpRightIcon
                        className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <CtaBanner />
    </>
  );
}
