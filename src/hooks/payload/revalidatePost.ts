import { revalidatePath } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload';

import { revalidateRoutePattern } from '@/hooks/payload/revalidateRoute';
import type { Category, Post } from '@/types/payload-types';

type CategoryRef = Post['categories'];

function categoryIds(...lists: CategoryRef[]) {
  const ids = lists.flatMap((list) =>
    (list ?? []).map((c: number | Category) => (typeof c === 'object' ? c.id : c)),
  );
  return [...new Set(ids)];
}

async function categorySlugs(req: PayloadRequest, ids: number[]) {
  if (ids.length === 0) return [];
  const { docs } = await req.payload.find({
    collection: 'categories',
    where: { id: { in: ids } },
    depth: 0,
    limit: ids.length,
    pagination: false,
    req,
  });
  return docs.map((c) => c.slug).filter(Boolean);
}

// §5.5: revalidate concrete paths + route patterns (incl. category pagination). Calls
// revalidatePath directly (C13).
async function revalidate(
  req: PayloadRequest,
  slugs: (string | null | undefined)[],
  cats: number[],
) {
  revalidatePath('/');
  revalidatePath('/blog');
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/blog/${slug}`);
  revalidateRoutePattern('/blog/page/[n]');
  revalidateRoutePattern('/blog/[slug]');
  for (const slug of await categorySlugs(req, cats)) revalidatePath(`/blog/category/${slug}`);
  revalidateRoutePattern('/blog/category/[slug]/page/[n]');
  revalidatePath('/sitemap.xml');
}

export const revalidatePostAfterChange: CollectionAfterChangeHook<Post> = async ({
  doc,
  previousDoc,
  context,
  req,
}) => {
  if (context.disableRevalidate) return doc;
  // Draft saves of a never-published post change nothing public.
  if (doc._status !== 'published' && previousDoc?._status !== 'published') return doc;

  await revalidate(
    req,
    [doc.slug, previousDoc?.slug],
    categoryIds(doc.categories, previousDoc?.categories),
  );
  return doc;
};

export const revalidatePostAfterDelete: CollectionAfterDeleteHook<Post> = async ({
  doc,
  context,
  req,
}) => {
  if (context.disableRevalidate) return doc;
  await revalidate(req, [doc.slug], categoryIds(doc.categories));
  return doc;
};
