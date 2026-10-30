import { UsersIcon } from 'lucide-react';

import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { about } from '@/content/about';

// TODO(spec): team members not provided yet; renders an empty state until they are.
export function Team() {
  const { eyebrow, title, empty } = about.team;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <div className="mt-14">
        <EmptyState icon={UsersIcon} {...empty} />
      </div>
    </section>
  );
}
