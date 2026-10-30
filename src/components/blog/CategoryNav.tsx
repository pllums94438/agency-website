import Link from 'next/link';

import { blogPage } from '@/content/pages';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/payload-types';

interface CategoryNavProps {
  categories: Category[];
  /** Slug of the current category; undefined on /blog. */
  active?: string;
}

export function CategoryNav({ categories, active }: CategoryNavProps) {
  const chip = (isActive: boolean) =>
    cn(
      'inline-flex rounded-full border px-4 py-1.5 text-sm transition-colors',
      isActive
        ? 'border-brand/60 bg-brand/10 text-fg'
        : 'border-border text-fg-muted hover:border-fg/30 hover:text-fg',
    );

  return (
    <nav aria-label={blogPage.categoriesLabel} className="mt-10">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link href="/blog" aria-current={active ? undefined : 'page'} className={chip(!active)}>
            {blogPage.allLabel}
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/blog/category/${category.slug}`}
              aria-current={active === category.slug ? 'page' : undefined}
              className={chip(active === category.slug)}
            >
              {category.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
