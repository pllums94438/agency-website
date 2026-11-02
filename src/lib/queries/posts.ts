import 'server-only';

import type { Where } from 'payload';
import { cache } from 'react';

import { withDbFallback, withDbRetry } from '@/lib/queries/db';
import type { Post } from '@/types/payload-types';

// §3.1: blog lists are paginated 9 per page.
export const POSTS_PER_PAGE = 9;

const published: Where = { _status: { equals: 'published' } };

// Categories are public (A14).
export const getCategories = cache(async () => {
  const { docs } = await withDbRetry((payload) =>
    payload.find({
      collection: 'categories',
      sort: 'title',
      depth: 0,
      pagination: false,
    }),
  );
  return docs;
});

export const getCategoryBySlug = cache(async (slug: string) => {
  const { docs } = await withDbRetry((payload) =>
    payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      depth: 0,
      limit: 1,
    }),
  );
  return docs[0] ?? null;
});

/** One page of published posts, newest first. `categoryId` narrows to a category. */
export const getPosts = cache(async (page: number = 1, categoryId?: number) => {
  const where: Where = categoryId
    ? { and: [published, { categories: { in: [categoryId] } }] }
    : published;
  const result = await withDbRetry((payload) =>
    payload.find({
      collection: 'posts',
      where,
      sort: '-publishedAt',
      limit: POSTS_PER_PAGE,
      page,
      depth: 1,
    }),
  );
  return {
    posts: result.docs,
    page: result.page ?? page,
    totalPages: result.totalPages,
    totalDocs: result.totalDocs,
  };
});

// Home page only: on a database outage the section shows its empty state instead of failing
// the whole page.
export const getLatestPosts = cache(async (limit: number) =>
  withDbFallback(
    'latest posts',
    async (payload) =>
      (
        await payload.find({
          collection: 'posts',
          where: published,
          sort: '-publishedAt',
          limit,
          depth: 1,
        })
      ).docs,
    [],
  ),
);

/** Published post by slug; in draft mode (preview) the latest draft version instead. */
export const getPostBySlug = cache(async (slug: string, draft: boolean = false) => {
  const { docs } = await withDbRetry((payload) =>
    payload.find({
      collection: 'posts',
      where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
      draft,
      limit: 1,
      depth: 2,
    }),
  );
  return docs[0] ?? null;
});

/** Up to `limit` published posts sharing a category with `post`, excluding it. */
export const getRelatedPosts = cache(async (post: Post, limit: number = 3) => {
  const categoryIds = (post.categories ?? []).map((c) => (typeof c === 'object' ? c.id : c));
  if (categoryIds.length === 0) return [];
  const { docs } = await withDbRetry((payload) =>
    payload.find({
      collection: 'posts',
      where: {
        and: [published, { categories: { in: categoryIds } }, { id: { not_equals: post.id } }],
      },
      sort: '-publishedAt',
      limit,
      depth: 1,
    }),
  );
  return docs;
});

export const getAllPublishedPosts = cache(async () => {
  const { docs } = await withDbRetry((payload) =>
    payload.find({
      collection: 'posts',
      where: published,
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true, categories: true },
    }),
  );
  return docs;
});
