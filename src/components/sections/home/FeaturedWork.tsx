import { ArrowRightIcon, FolderOpenIcon } from 'lucide-react';
import Link from 'next/link';

import { HorizontalScroll } from '@/components/motion/HorizontalScroll';
import { Stagger } from '@/components/motion/Stagger';
import { StaggerItem } from '@/components/motion/StaggerItem';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { CaseStudyCard } from '@/components/work/CaseStudyCard';
import { home } from '@/content/home';
import type { CaseStudy } from '@/types/payload-types';

// Desktop cards are min(42vw, 36rem) wide in the horizontal row (globals.css).
const CARD_SIZES = '(min-width: 1024px) min(42vw, 36rem), (min-width: 768px) 33vw, 100vw';

interface FeaturedWorkProps {
  caseStudies: CaseStudy[];
}

// §3.2 section 6: horizontal scroll on desktop (HorizontalScroll, GSAP; row layout in
// globals.css), a staggered vertical stack on mobile (Motion). Typed empty state when there is no
// featured work (A16).
export function FeaturedWork({ caseStudies }: FeaturedWorkProps) {
  const { eyebrow, title, linkLabel, empty } = home.work;

  return (
    <section className="overflow-x-clip border-t border-border">
      <HorizontalScroll className="container-page py-24 md:py-32">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          action={
            caseStudies.length > 0 && (
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
              >
                {linkLabel}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            )
          }
        />
        <div data-hscroll-viewport className="mt-14">
          {caseStudies.length > 0 ? (
            <Stagger className="grid gap-4 md:grid-cols-3 md:gap-6">
              {caseStudies.map((caseStudy) => (
                <StaggerItem key={caseStudy.id}>
                  <CaseStudyCard caseStudy={caseStudy} sizes={CARD_SIZES} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState icon={FolderOpenIcon} {...empty} />
          )}
        </div>
      </HorizontalScroll>
    </section>
  );
}
