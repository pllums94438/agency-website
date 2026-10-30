import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { Service } from '@/content/services';
import { serviceTemplate } from '@/content/services';
import { icons } from '@/lib/icons';

interface ServiceHeroProps {
  service: Service;
}

// §3.3 item 1: title, one-line value prop, CTA.
export function ServiceHero({ service }: ServiceHeroProps) {
  const Icon = icons[service.icon];
  const cta = serviceTemplate.heroCta;

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-glow" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid mask-fade-radial opacity-50"
      />
      <div className="container-page py-20 md:py-32">
        <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-[0.15em] uppercase">
          <ol className="flex flex-wrap items-center gap-2 text-fg-muted">
            <li>
              <Link href="/services" className="transition-colors hover:text-fg">
                {serviceTemplate.overview.eyebrow}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-brand">
              {service.title}
            </li>
          </ol>
        </nav>
        <span className="mt-10 flex size-14 items-center justify-center rounded-2xl border border-border bg-surface text-brand">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-8 max-w-4xl font-heading text-5xl font-semibold tracking-tighter text-balance md:text-7xl">
          {service.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-fg-muted md:text-xl">
          {service.valueProp}
        </p>
        <Button asChild size="cta" className="mt-10">
          <Link href={cta.href}>
            {cta.label}
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
