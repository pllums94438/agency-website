import { revalidatePath } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

import { revalidateRoutePattern } from '@/hooks/payload/revalidateRoute';
import type { CaseStudy } from '@/types/payload-types';

// §5.6: revalidate concrete paths, the detail pattern and related service pages (C13).
function revalidate(slugs: (string | null | undefined)[], services: CaseStudy['service'][]) {
  revalidatePath('/');
  revalidatePath('/work');
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/work/${slug}`);
  revalidateRoutePattern('/work/[slug]');
  for (const service of new Set(services.flatMap((s) => s ?? []))) {
    revalidatePath(`/services/${service}`);
  }
  revalidatePath('/sitemap.xml');
}

export const revalidateCaseStudyAfterChange: CollectionAfterChangeHook<CaseStudy> = ({
  doc,
  previousDoc,
  context,
}) => {
  if (context.disableRevalidate) return doc;
  if (doc._status !== 'published' && previousDoc?._status !== 'published') return doc;

  revalidate([doc.slug, previousDoc?.slug], [doc.service, previousDoc?.service]);
  return doc;
};

export const revalidateCaseStudyAfterDelete: CollectionAfterDeleteHook<CaseStudy> = ({
  doc,
  context,
}) => {
  if (context.disableRevalidate) return doc;
  revalidate([doc.slug], [doc.service]);
  return doc;
};
