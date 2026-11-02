import { ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { services } from '@/content/services';
import { mediaImage } from '@/lib/media';
import type { CaseStudy } from '@/types/payload-types';

interface CaseStudyCardProps {
  caseStudy: CaseStudy;
  /** `sizes` for the cover image; defaults to the 3-column grid. */
  sizes?: string;
  /** Load the cover immediately: set on the /work first row, where it can be the LCP image. */
  eager?: boolean;
  /** Fetch the cover at high priority: the one likeliest LCP image (first /work card). */
  highPriority?: boolean;
  /** h2 on /work (directly under the page h1), h3 inside a home section. */
  headingLevel?: 2 | 3;
}

const GRID_SIZES = '(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

const serviceTitle = (slug: string) => services.find((s) => s.slug === slug)?.title ?? slug;

export function CaseStudyCard({
  caseStudy,
  sizes = GRID_SIZES,
  eager = false,
  highPriority = false,
  headingLevel = 3,
}: CaseStudyCardProps) {
  const cover = mediaImage(caseStudy.coverImage, 'card');
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <Link
      href={`/work/${caseStudy.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40 transition-colors hover:border-brand/50"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        {cover && (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={sizes}
            loading={eager || highPriority ? 'eager' : undefined}
            fetchPriority={highPriority ? 'high' : undefined}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {caseStudy.client && (
          <p className="font-mono text-xs tracking-[0.15em] text-fg-muted uppercase">
            {caseStudy.client}
          </p>
        )}
        <Heading className="mt-2 font-heading text-xl font-semibold tracking-tight">
          {caseStudy.title}
        </Heading>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-pretty text-fg-muted">
          {caseStudy.summary}
        </p>
        <div className="mt-6 flex items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-2">
            {caseStudy.service?.map((slug) => (
              <li
                key={slug}
                className="rounded-full border border-border px-2.5 py-0.5 text-xs text-fg-muted"
              >
                {serviceTitle(slug)}
              </li>
            ))}
          </ul>
          <ArrowUpRightIcon className="size-4 shrink-0 text-fg-muted" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
