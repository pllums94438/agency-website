import { NewspaperIcon } from 'lucide-react';

import { Pagination } from '@/components/blog/Pagination';
import { PostGrid } from '@/components/blog/PostGrid';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import type { NavLink } from '@/content/site';
import type { Post } from '@/types/payload-types';

interface BlogListingProps {
  posts: Post[];
  basePath: string;
  page: number;
  totalPages: number;
  empty: { title: string; body: string; action?: NavLink };
}

// Covers in the first row (up to 3 columns) can be the LCP image, depending on the viewport.
const EAGER_COVERS = 3;

// Shared body of /blog, /blog/page/[n] and the category pages (§3.1).
export function BlogListing({ posts, basePath, page, totalPages, empty }: BlogListingProps) {
  return (
    <section className="container-page py-16 md:py-24">
      {posts.length > 0 ? (
        <>
          <PostGrid posts={posts} eagerCount={EAGER_COVERS} headingLevel={2} />
          <Pagination basePath={basePath} page={page} totalPages={totalPages} />
        </>
      ) : (
        <EmptyState icon={NewspaperIcon} {...empty} />
      )}
    </section>
  );
}
