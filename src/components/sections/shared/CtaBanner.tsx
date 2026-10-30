import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { home } from '@/content/home';

// §3.2 section 9. The magnetic button is a Phase 4 motion wrapper around this Button.
export function CtaBanner() {
  const { title, body, action } = home.cta;

  return (
    <section className="container-page py-24 md:py-32">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center md:px-16 md:py-24">
        <div aria-hidden="true" className="absolute inset-0 bg-glow" />
        <div aria-hidden="true" className="absolute inset-0 bg-grid mask-fade-radial opacity-40" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="font-heading text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            {title}
          </h2>
          <p className="mt-6 text-lg text-pretty text-fg-muted">{body}</p>
          <Button asChild size="cta" className="mt-10">
            <Link href={action.href}>
              {action.label}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
