import { ArrowRightIcon, FolderOpenIcon } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { CaseStudyCard } from '@/components/work/CaseStudyCard';
import { home } from '@/content/home';
import type { CaseStudy } from '@/types/payload-types';

interface FeaturedWorkProps {
  caseStudies: CaseStudy[];
}

// §3.2 section 6. Typed empty state in Phase 2 (A16); horizontal scroll on desktop is Phase 4.
export function FeaturedWork({ caseStudies }: FeaturedWorkProps) {
  const { eyebrow, title, linkLabel, empty } = home.work;

  return (
    <section className="border-t border-border">
      <div className="container-page py-24 md:py-32">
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
        <div className="mt-14">
          {caseStudies.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
              {caseStudies.map((caseStudy) => (
                <li key={caseStudy.id}>
                  <CaseStudyCard caseStudy={caseStudy} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={FolderOpenIcon} {...empty} />
          )}
        </div>
      </div>
    </section>
  );
}
