import { NewspaperIcon } from 'lucide-react';
import type { Metadata } from 'next';

import { CategoryNav } from '@/components/blog/CategoryNav';
import { PostGrid } from '@/components/blog/PostGrid';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { getCategories } from '@/lib/queries/posts';
import type { Post } from '@/types/payload-types';

export const metadata: Metadata = { title: blogPage.eyebrow, description: blogPage.description };

export default async function BlogPage() {
  const categories = await getCategories();
  // Phase 3: getPosts({ page: 1 }) with 9 per page and /blog/page/[n].
  const posts: Post[] = [];

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={blogPage.title}
        description={blogPage.description}
      >
        <CategoryNav categories={categories} />
      </PageHeader>
      <section className="container-page py-16 md:py-24">
        {posts.length > 0 ? (
          <PostGrid posts={posts} />
        ) : (
          <EmptyState icon={NewspaperIcon} {...blogPage.empty} />
        )}
      </section>
    </>
  );
}
