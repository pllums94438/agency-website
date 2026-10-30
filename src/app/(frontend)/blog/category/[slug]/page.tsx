import { NewspaperIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CategoryNav } from '@/components/blog/CategoryNav';
import { PostGrid } from '@/components/blog/PostGrid';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { getCategories, getCategoryBySlug } from '@/lib/queries/posts';
import type { Post } from '@/types/payload-types';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  return category
    ? { title: category.title, description: category.description || blogPage.description }
    : {};
}

// §3.1: unpaginated until a category has more than 9 posts (A20). Posts arrive in Phase 3.
export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!category) notFound();
  // Phase 3: getPostsByCategory(category.id)
  const posts: Post[] = [];

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={category.title}
        description={category.description || undefined}
      >
        <CategoryNav categories={categories} active={category.slug} />
      </PageHeader>
      <section className="container-page py-16 md:py-24">
        {posts.length > 0 ? (
          <PostGrid posts={posts} />
        ) : (
          <EmptyState icon={NewspaperIcon} {...blogPage.categoryEmpty} />
        )}
      </section>
    </>
  );
}
