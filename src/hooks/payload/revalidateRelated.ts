import { revalidatePath } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

import { revalidateRoutePattern } from '@/hooks/payload/revalidateRoute';
import type { Author, Category, Media } from '@/types/payload-types';

// Content that appears on other documents' pages. Each hook refreshes every page that shows it,
// calls revalidatePath directly (C13) and honours context.disableRevalidate (R5).

function revalidateCategoryPages(slugs: (string | null | undefined)[]) {
  revalidatePath('/'); // latest-post cards show a category
  revalidatePath('/blog');
  revalidateRoutePattern('/blog/page/[n]');
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/blog/category/${slug}`);
  revalidateRoutePattern('/blog/category/[slug]/page/[n]');
  revalidateRoutePattern('/blog/[slug]'); // post headers list their categories
  revalidatePath('/sitemap.xml');
}

export const revalidateCategoryAfterChange: CollectionAfterChangeHook<Category> = ({
  doc,
  previousDoc,
  context,
}) => {
  if (!context.disableRevalidate) revalidateCategoryPages([doc.slug, previousDoc?.slug]);
  return doc;
};

export const revalidateCategoryAfterDelete: CollectionAfterDeleteHook<Category> = ({
  doc,
  context,
}) => {
  if (!context.disableRevalidate) revalidateCategoryPages([doc.slug]);
  return doc;
};

// Authors appear on post pages only (byline + author card).
export const revalidateAuthorAfterChange: CollectionAfterChangeHook<Author> = ({
  doc,
  context,
}) => {
  if (!context.disableRevalidate) revalidateRoutePattern('/blog/[slug]');
  return doc;
};

export const revalidateAuthorAfterDelete: CollectionAfterDeleteHook<Author> = ({
  doc,
  context,
}) => {
  if (!context.disableRevalidate) revalidateRoutePattern('/blog/[slug]');
  return doc;
};

// Media is used site-wide (covers, logos, trust logos, OG images), so refresh everything.
export const revalidateMediaAfterChange: CollectionAfterChangeHook<Media> = ({ doc, context }) => {
  if (!context.disableRevalidate) revalidatePath('/', 'layout');
  return doc;
};

export const revalidateMediaAfterDelete: CollectionAfterDeleteHook<Media> = ({ doc, context }) => {
  if (!context.disableRevalidate) revalidatePath('/', 'layout');
  return doc;
};
