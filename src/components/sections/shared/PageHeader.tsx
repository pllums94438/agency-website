import type { ReactNode } from 'react';

import { SectionHeading } from '@/components/sections/shared/SectionHeading';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

// Header band for inner pages: the page's h1 over the token glow.
export function PageHeader({ eyebrow, title, description, children }: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-glow" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid mask-fade-radial opacity-40"
      />
      <div className="container-page py-20 md:py-28">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
        {children}
      </div>
    </section>
  );
}
