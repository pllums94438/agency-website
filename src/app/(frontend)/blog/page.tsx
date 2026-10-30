import { BlogListing } from '@/components/blog/BlogListing';
import { CategoryNav } from '@/components/blog/CategoryNav';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { blogPage } from '@/content/pages';
import { getCategories, getPosts } from '@/lib/queries/posts';
import { buildMetadata } from '@/lib/seo';

export const generateMetadata = () =>
  buildMetadata({ title: blogPage.eyebrow, description: blogPage.description, path: '/blog' });

// §3.1: page 1 of the blog; later pages live at /blog/page/[n].
export default async function BlogPage() {
  const [categories, { posts, totalPages }] = await Promise.all([getCategories(), getPosts(1)]);

  return (
    <>
      <PageHeader
        eyebrow={blogPage.eyebrow}
        title={blogPage.title}
        description={blogPage.description}
      >
        <CategoryNav categories={categories} />
      </PageHeader>
      <BlogListing
        posts={posts}
        basePath="/blog"
        page={1}
        totalPages={totalPages}
        empty={blogPage.empty}
      />
    </>
  );
}
