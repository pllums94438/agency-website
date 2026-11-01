import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { SplitTextReveal } from '@/components/motion/SplitTextReveal';
import { HeroSceneLoader } from '@/components/three/HeroSceneLoader';
import { Button } from '@/components/ui/button';
import { home } from '@/content/home';

interface HeroProps {
  headline: string;
  subheadline: string;
}

// §3.2 section 1. The headline is the LCP element and stays visible in SSR HTML (R8);
// SplitTextReveal runs the intro. The 3D Agent Network (HeroSceneLoader, §6.4) sits behind the
// text and never takes pointer events.
export function Hero({ headline, subheadline }: HeroProps) {
  const { eyebrow, primary, secondary } = home.hero;

  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-glow" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid mask-fade-radial opacity-60"
      />
      <HeroSceneLoader />
      <SplitTextReveal className="container-page flex flex-col justify-center py-20 md:min-h-[calc(100svh-4rem)] md:py-28">
        <p
          data-intro
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-surface/60 px-3 py-1 font-mono text-[0.7rem] tracking-[0.15em] text-fg-muted uppercase sm:rounded-full sm:text-xs"
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-2" />
          {eyebrow}
        </p>
        <h1
          data-split
          className="mt-8 max-w-5xl font-heading text-display font-semibold tracking-tighter text-balance"
        >
          {headline}
        </h1>
        <p data-intro className="mt-8 max-w-2xl text-lg text-pretty text-fg-muted md:text-xl">
          {subheadline}
        </p>
        <div data-intro className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="cta">
            <Link href={primary.href}>
              {primary.label}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="cta" variant="outline">
            <Link href={secondary.href}>{secondary.label}</Link>
          </Button>
        </div>
      </SplitTextReveal>
    </section>
  );
}
