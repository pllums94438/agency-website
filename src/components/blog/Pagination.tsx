import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { blogPage } from '@/content/pages';
import { pageHref, pageItems } from '@/lib/pagination';
import { cn } from '@/lib/utils';

interface PaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
}

// Server component: plain links, so pagination works without JS (§1).
export function Pagination({ basePath, page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;
  const { previous, next, label } = blogPage.pagination;
  const step = 'inline-flex h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm';

  return (
    <nav aria-label={label} className="mt-14 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1)}
          rel="prev"
          className={cn(step, 'hover:border-fg/30')}
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          {previous}
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
      <ul className="flex items-center gap-1">
        {pageItems(page, totalPages).map((item, index) =>
          item === null ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-2 text-fg-muted">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={pageHref(basePath, item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  'inline-flex size-10 items-center justify-center rounded-lg text-sm tabular-nums transition-colors',
                  item === page
                    ? 'border border-brand/60 bg-brand/10 text-fg'
                    : 'text-fg-muted hover:text-fg',
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
      {page < totalPages ? (
        <Link
          href={pageHref(basePath, page + 1)}
          rel="next"
          className={cn(step, 'hover:border-fg/30')}
        >
          {next}
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );
}
