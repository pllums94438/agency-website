import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { site } from '@/content/site';

// Shared by (frontend)/not-found.tsx (notFound() calls) and app/global-not-found.tsx (unmatched URLs).
export function NotFoundContent() {
  const { eyebrow, title, body, primary, secondary } = site.notFound;

  return (
    <section className="relative container-page flex flex-col items-start py-24 md:py-36">
      {/* Decorative watermark: generated content, so it isn't text for screen readers or axe. */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-4 font-heading text-[clamp(7rem,28vw,20rem)] leading-none font-semibold tracking-tighter text-surface select-none before:content-['404'] md:right-8"
      />
      <p className="relative font-mono text-xs tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
      <h1 className="relative mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance md:text-6xl">
        {title}
      </h1>
      <p className="relative mt-6 max-w-xl text-lg text-pretty text-fg-muted">{body}</p>
      <div className="relative mt-10 flex flex-wrap gap-3">
        <Button asChild size="cta">
          <Link href={primary.href}>{primary.label}</Link>
        </Button>
        <Button asChild size="cta" variant="outline">
          <Link href={secondary.href}>{secondary.label}</Link>
        </Button>
      </div>
    </section>
  );
}
