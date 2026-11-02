import Image from 'next/image';
import Link from 'next/link';

import { mediaImage } from '@/lib/media';
import { formatDate } from '@/lib/utils';
import type { Post } from '@/types/payload-types';

interface PostCardProps {
  post: Post;
  /** Load the cover immediately: set on list pages' first row, where it can be the LCP image. */
  eager?: boolean;
  /** Fetch the cover at high priority: the one likeliest LCP image (first card of a list page). */
  highPriority?: boolean;
  /** h2 on list pages (directly under the page h1), h3 inside a home section. */
  headingLevel?: 2 | 3;
}

export function PostCard({
  post,
  eager = false,
  highPriority = false,
  headingLevel = 3,
}: PostCardProps) {
  const cover = mediaImage(post.coverImage, 'card');
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const category = post.categories?.find((c) => typeof c === 'object');

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40 transition-colors hover:border-brand/50"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
        {cover && (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            loading={eager || highPriority ? 'eager' : undefined}
            fetchPriority={highPriority ? 'high' : undefined}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {category && typeof category === 'object' && (
          <p className="font-mono text-xs tracking-[0.15em] text-brand uppercase">
            {category.title}
          </p>
        )}
        <Heading className="mt-2 font-heading text-xl font-semibold tracking-tight text-balance">
          {post.title}
        </Heading>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-pretty text-fg-muted">{post.excerpt}</p>
        <p className="mt-6 flex gap-3 text-xs text-fg-muted">
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          )}
          {post.readingTime && <span>{post.readingTime} min read</span>}
        </p>
      </div>
    </Link>
  );
}
