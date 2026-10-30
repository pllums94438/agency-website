import 'server-only';

import { cache } from 'react';

import { getPayloadClient } from '@/lib/payload';

// Categories are public (A14). Post queries arrive in Phase 3.
export const getCategories = cache(async () => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'categories',
    sort: 'title',
    depth: 0,
    pagination: false,
  });
  return docs;
});

export const getCategoryBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
  });
  return docs[0] ?? null;
});
