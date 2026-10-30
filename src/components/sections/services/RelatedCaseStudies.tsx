import { FolderOpenIcon } from 'lucide-react';

import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { CaseStudyCard } from '@/components/work/CaseStudyCard';
import { serviceTemplate } from '@/content/services';
import type { CaseStudy } from '@/types/payload-types';

interface RelatedCaseStudiesProps {
  caseStudies: CaseStudy[];
}

// §3.3 item 6, filtered by the `service` relation from Phase 3. Typed empty state for now (A16).
export function RelatedCaseStudies({ caseStudies }: RelatedCaseStudiesProps) {
  const { eyebrow, title, empty } = serviceTemplate.related;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} />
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
    </section>
  );
}
