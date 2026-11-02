import { PostCard } from '@/components/blog/PostCard';
import type { Post } from '@/types/payload-types';

interface PostGridProps {
  posts: Post[];
  /** How many leading cards load their cover eagerly (the LCP candidates above the fold). */
  eagerCount?: number;
  /** Card heading level (see PostCard). */
  headingLevel?: 2 | 3;
}

// The first eager card also gets fetchpriority=high (on phones it is the LCP image).
export function PostGrid({ posts, eagerCount = 0, headingLevel }: PostGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {posts.map((post, index) => (
        <li key={post.id}>
          <PostCard
            post={post}
            eager={index < eagerCount}
            highPriority={eagerCount > 0 && index === 0}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}
