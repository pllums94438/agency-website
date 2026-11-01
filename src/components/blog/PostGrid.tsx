import { PostCard } from '@/components/blog/PostCard';
import type { Post } from '@/types/payload-types';

interface PostGridProps {
  posts: Post[];
  /** How many leading cards load their cover eagerly (the LCP candidates above the fold). */
  eagerCount?: number;
}

export function PostGrid({ posts, eagerCount = 0 }: PostGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {posts.map((post, index) => (
        <li key={post.id}>
          <PostCard post={post} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  );
}
