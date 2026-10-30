import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { BlogListing } from '@/components/blog/BlogListing';
import { CategoryNav } from '@/components/blog/CategoryNav';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { parsePageParam } from '@/lib/pagination';
import { getCategories, getPosts } from '@/lib/queries/posts';
import { buildMetadata } from '@/lib/seo';

interface BlogPageNProps {
  params: Promise<{ n: string }>;
}

export async function generateStaticParams() {
  const { totalPages } = await getPosts(1);
  return Array.from({ length: Math.max(totalPages - 1, 0) }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: BlogPageNProps): Promise<Metadata> {
  const page = parsePageParam((await params).n);
  if (!page) return {};
  return buildMetadata({
    title: `${blogPage.eyebrow} · ${blogPage.pagination.page} ${page}`,
    description: blogPage.description,
    path: `/blog/page/${page}`,
  });
}

// §3.1 / A20: /blog/page/1 → /blog; out-of-range or malformed pages 404.
export default async function BlogPageN({ params }: BlogPageNProps) {
  const page = parsePageParam((await params).n);
  if (page === null) notFound();
  if (page === 1) permanentRedirect('/blog');

  const [categories, { posts, totalPages }] = await Promise.all([getCategories(), getPosts(page)]);
  if (page > totalPages) notFound();

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={blogPage.title}
        description={`${blogPage.pagination.page} ${page} / ${totalPages}`}
      >
        <CategoryNav categories={categories} />
      </PageHeader>
      <BlogListing
        posts={posts}
        basePath="/blog"
        page={page}
        totalPages={totalPages}
        empty={blogPage.empty}
      />
    </>
  );
}
