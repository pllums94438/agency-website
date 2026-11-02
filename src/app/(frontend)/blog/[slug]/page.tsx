import { ArrowLeftIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AuthorCard } from '@/components/blog/AuthorCard';
import { PostGrid } from '@/components/blog/PostGrid';
import { RichText } from '@/components/blog/RichText';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { PreviewBar } from '@/components/preview/PreviewBar';
import { JsonLd } from '@/components/seo/JsonLd';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { blogPost } from '@/content/pages';
import { extractToc } from '@/lib/lexical';
import { mediaImage } from '@/lib/media';
import { getAllPublishedPosts, getPostBySlug, getRelatedPosts } from '@/lib/queries/posts';
import { formatDate } from '@/lib/utils';
import { articleJsonLd, breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

// §9: statically generated; new slugs render on demand and are then cached, and the post hooks
// revalidate on publish. Draft mode (preview) bypasses the cache for the editor only.
export async function generateStaticParams() {
  const posts = await getAllPublishedPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  if (!post) return {};
  // §9 OG order: seo.ogImage → cover image (og size) → generated fallback (inside buildMetadata).
  return buildMetadata({
    title: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.seo?.ogImage || post.coverImage,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const post = await getPostBySlug(slug, isDraft);
  if (!post) notFound();

  const cover = mediaImage(post.coverImage, 'hero');
  const author = typeof post.author === 'object' ? post.author : null;
  const categories = (post.categories ?? []).filter((c) => typeof c === 'object');
  const toc = extractToc(post.content);
  const related = await getRelatedPosts(post);
  const path = `/blog/${post.slug}`;
  const article = await articleJsonLd({
    title: post.title,
    description: post.excerpt,
    path,
    image: post.seo?.ogImage || post.coverImage,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    authorName: author?.name,
  });
  const breadcrumb = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path },
  ]);

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      {isDraft && <PreviewBar path={`/blog/${slug}`} />}
      <article>
        <header className="container-page pt-12 md:pt-20">
          <Link
            href={blogPost.back.href}
            className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            {blogPost.back.label}
          </Link>
          <div className="mt-10 max-w-4xl">
            {categories.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/blog/category/${category.slug}`}
                      className="font-mono text-xs tracking-[0.15em] text-brand uppercase hover:text-fg"
                    >
                      {category.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-balance md:text-6xl">
              {post.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-pretty text-fg-muted md:text-xl">
              {post.excerpt}
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
              {author && <span className="font-medium text-fg">{author.name}</span>}
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              )}
              {post.readingTime && (
                <span>
                  {post.readingTime} {blogPost.minRead}
                </span>
              )}
            </p>
          </div>
        </header>

        {cover && (
          <div className="container-page mt-12">
            <Image
              src={cover.src}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              sizes="(min-width: 1280px) 1216px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="aspect-[16/9] w-full rounded-2xl border border-border object-cover"
            />
          </div>
        )}

        <div className="container-page mt-12 grid gap-12 md:mt-16 lg:grid-cols-12">
          <aside className="lg:order-last lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <TableOfContents entries={toc} />
            </div>
          </aside>
          <div className="min-w-0 lg:col-span-8">
            <RichText data={post.content} />
            {author && (
              <div className="mt-16">
                <AuthorCard author={author} />
              </div>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="container-page mt-24 border-t border-border pt-20 md:mt-32">
          <SectionHeading eyebrow={blogPost.related.eyebrow} title={blogPost.related.title} />
          <div className="mt-12">
            <PostGrid posts={related} />
          </div>
        </section>
      )}
      <CtaBanner />
    </>
  );
}
