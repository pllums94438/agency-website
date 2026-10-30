import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import type { ServiceItem } from '@/content/services';
import { serviceTemplate } from '@/content/services';
import { cn } from '@/lib/utils';

interface ProblemsProps {
  problems: readonly ServiceItem[];
}

// §3.3 item 2 (3–4 items).
export function Problems({ problems }: ProblemsProps) {
  const { eyebrow, title } = serviceTemplate.problems;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <ul
        className={cn(
          'mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border',
          // 3 items in one row, 4 as a 2×2 grid: never an empty cell.
          problems.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2',
        )}
      >
        {problems.map((problem, index) => (
          <li key={problem.title} className="bg-bg p-7 md:p-10">
            <span className="font-mono text-sm text-brand">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-4 font-heading text-2xl font-semibold tracking-tight">
              {problem.title}
            </h3>
            <p className="mt-3 text-pretty text-fg-muted">{problem.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
