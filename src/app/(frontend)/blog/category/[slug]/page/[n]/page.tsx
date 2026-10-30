import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { BlogListing } from '@/components/blog/BlogListing';
import { CategoryNav } from '@/components/blog/CategoryNav';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { parsePageParam } from '@/lib/pagination';
import { getCategories, getCategoryBySlug, getPosts } from '@/lib/queries/posts';
import { buildMetadata } from '@/lib/seo';

interface CategoryPageNProps {
  params: Promise<{ slug: string; n: string }>;
}

// Route implied by §3.1 ("same pattern as /blog") but missing from the §4 tree; logged.
export async function generateStaticParams() {
  const categories = await getCategories();
  const params = await Promise.all(
    categories.map(async ({ id, slug }) => {
      const { totalPages } = await getPosts(1, id);
      return Array.from({ length: Math.max(totalPages - 1, 0) }, (_, i) => ({
        slug,
        n: String(i + 2),
      }));
    }),
  );
  return params.flat();
}

export async function generateMetadata({ params }: CategoryPageNProps): Promise<Metadata> {
  const { slug, n } = await params;
  const [category, page] = [await getCategoryBySlug(slug), parsePageParam(n)];
  if (!category || !page) return {};
  return buildMetadata({
    title: `${category.title} · ${blogPage.pagination.page} ${page}`,
    description: category.description || blogPage.description,
    path: `/blog/category/${category.slug}/page/${page}`,
  });
}

export default async function CategoryPageN({ params }: CategoryPageNProps) {
  const { slug, n } = await params;
  const page = parsePageParam(n);
  const [category, categories] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!category || page === null) notFound();
  if (page === 1) permanentRedirect(`/blog/category/${category.slug}`);

  const { posts, totalPages } = await getPosts(page, category.id);
  if (page > totalPages) notFound();

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={category.title}
        description={`${blogPage.pagination.page} ${page} / ${totalPages}`}
      >
        <CategoryNav categories={categories} active={category.slug} />
      </PageHeader>
      <BlogListing
        posts={posts}
        basePath={`/blog/category/${category.slug}`}
        page={page}
        totalPages={totalPages}
        empty={blogPage.categoryEmpty}
      />
    </>
  );
}
