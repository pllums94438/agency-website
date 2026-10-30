import { FolderOpenIcon } from 'lucide-react';

import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { CaseStudyCard } from '@/components/work/CaseStudyCard';
import { workPage } from '@/content/pages';
import { getCaseStudies } from '@/lib/queries/caseStudies';
import { buildMetadata } from '@/lib/seo';

export const generateMetadata = () =>
  buildMetadata({ title: workPage.title, description: workPage.description, path: '/work' });

export default async function WorkPage() {
  const caseStudies = await getCaseStudies();

  return (
    <>
      <PageHeader
        eyebrow={workPage.eyebrow}
        title={workPage.title}
        description={workPage.description}
      />
      <section className="container-page py-16 md:py-24">
        {caseStudies.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {caseStudies.map((caseStudy) => (
              <li key={caseStudy.id}>
                <CaseStudyCard caseStudy={caseStudy} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={FolderOpenIcon} {...workPage.empty} />
        )}
      </section>
      <CtaBanner />
    </>
  );
}
