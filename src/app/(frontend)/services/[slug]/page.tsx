import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Deliverables } from '@/components/sections/services/Deliverables';
import { Problems } from '@/components/sections/services/Problems';
import { RelatedCaseStudies } from '@/components/sections/services/RelatedCaseStudies';
import { ServiceHero } from '@/components/sections/services/ServiceHero';
import { ServiceProcess } from '@/components/sections/services/ServiceProcess';
import { TechStackGrid } from '@/components/sections/services/TechStackGrid';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { FaqAccordion } from '@/components/sections/shared/FaqAccordion';
import { getService, services, serviceTemplate } from '@/content/services';
import { getCaseStudiesByService } from '@/lib/queries/caseStudies';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const service = getService((await params).slug);
  return service ? { title: service.title, description: service.valueProp } : {};
}

// §3.3 service page template.
export default async function ServicePage({ params }: ServicePageProps) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const related = await getCaseStudiesByService(service.slug);

  return (
    <>
      <ServiceHero service={service} />
      <Problems problems={service.problems} />
      <Deliverables deliverables={service.deliverables} />
      <TechStackGrid stack={service.techStack} />
      <ServiceProcess steps={service.process} />
      <RelatedCaseStudies caseStudies={related} />
      <FaqAccordion
        eyebrow={serviceTemplate.faq.eyebrow}
        title={serviceTemplate.faq.title}
        items={service.faq}
      />
      <CtaBanner />
    </>
  );
}
