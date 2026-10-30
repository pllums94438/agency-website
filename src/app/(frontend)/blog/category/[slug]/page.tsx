import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BlogListing } from '@/components/blog/BlogListing';
import { CategoryNav } from '@/components/blog/CategoryNav';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { getCategories, getCategoryBySlug, getPosts } from '@/lib/queries/posts';
import { buildMetadata } from '@/lib/seo';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) return {};
  return buildMetadata({
    title: category.title,
    description: category.description || blogPage.description,
    path: `/blog/category/${category.slug}`,
  });
}

// §3.1 / A20: unpaginated until the category has more than 9 posts, then /page/[n] like /blog.
export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!category) notFound();
  const { posts, totalPages } = await getPosts(1, category.id);

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={category.title}
        description={category.description || undefined}
      >
        <CategoryNav categories={categories} active={category.slug} />
      </PageHeader>
      <BlogListing
        posts={posts}
        basePath={`/blog/category/${category.slug}`}
        page={1}
        totalPages={totalPages}
        empty={blogPage.categoryEmpty}
      />
    </>
  );
}
