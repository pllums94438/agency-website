import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional element aligned to the right on desktop (e.g. a "View all" link). */
  action?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  as: Heading = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
        <Heading className="mt-4 font-heading text-3xl font-semibold tracking-tight text-balance md:text-5xl">
          {title}
        </Heading>
        {description && <p className="mt-4 text-lg text-pretty text-fg-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
