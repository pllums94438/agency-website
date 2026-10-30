'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { errorPage } from '@/content/pages';

interface ErrorPageProps {
  error: Error & { digest?: string };
  retry: () => void;
}

// §13: error boundary (Next 16.3+ `retry` re-fetches; see bundled error.md) for every data-fetching segment under (frontend). Never shows internals.
export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <section className="container-page flex flex-col items-start py-24 md:py-36">
      <p className="font-mono text-xs tracking-[0.2em] text-brand uppercase">{errorPage.eyebrow}</p>
      <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance md:text-6xl">
        {errorPage.title}
      </h1>
      <p className="mt-6 max-w-xl text-lg text-fg-muted">{errorPage.body}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button size="cta" onClick={() => retry()}>
          {errorPage.retry}
        </Button>
        <Button asChild size="cta" variant="outline">
          <Link href={errorPage.home.href}>{errorPage.home.label}</Link>
        </Button>
      </div>
    </section>
  );
}
