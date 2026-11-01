import { ArrowRightIcon, NewspaperIcon } from 'lucide-react';
import Link from 'next/link';

import { PostGrid } from '@/components/blog/PostGrid';
import { Reveal } from '@/components/motion/Reveal';
import { EmptyState } from '@/components/sections/shared/EmptyState';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import type { Post } from '@/types/payload-types';

interface LatestPostsProps {
  posts: Post[];
}

// §3.2 section 8: the post grid fades up when it enters view (Reveal, Motion). Typed empty state
// when there are no posts (A16).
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
            <Reveal>
              <PostGrid posts={posts} />
            </Reveal>
          ) : (
            <EmptyState icon={NewspaperIcon} {...empty} />
          )}
        </div>
      </div>
    </section>
  );
}
