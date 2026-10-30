import { ArrowRightIcon, NewspaperIcon } from 'lucide-react';
import Link from 'next/link';

import { PostGrid } from '@/components/blog/PostGrid';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import type { Post } from '@/types/payload-types';

interface LatestPostsProps {
  posts: Post[];
}

// §3.2 section 8. Typed empty state in Phase 2 (A16); fade-up reveal is Phase 4.
export function LatestPosts({ posts }: LatestPostsProps) {
  const { eyebrow, title, linkLabel, empty } = home.posts;

  return (
    <section className="border-t border-border">
      <div className="container-page py-24 md:py-32">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          action={
            posts.length > 0 && (
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
              >
                {linkLabel}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            )
          }
        />
        <div className="mt-14">
          {posts.length > 0 ? (
            <PostGrid posts={posts} />
          ) : (
            <EmptyState icon={NewspaperIcon} {...empty} />
          )}
        </div>
      </div>
    </section>
  );
}
