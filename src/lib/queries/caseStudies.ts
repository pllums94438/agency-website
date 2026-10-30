import 'server-only';

import type { Where } from 'payload';
import { cache } from 'react';

import type { ServiceSlug } from '@/content/services';
import { getPayloadClient } from '@/lib/payload';

const published: Where = { _status: { equals: 'published' } };

export const getCaseStudies = cache(async () => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'case-studies',
    where: published,
    sort: 'order',
    pagination: false,
    depth: 1,
  });
  return docs;
});

// §5.6: featured on home, max 3 shown.
export const getFeaturedCaseStudies = cache(async (limit: number = 3) => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'case-studies',
    where: { and: [published, { featured: { equals: true } }] },
    sort: 'order',
    limit,
    depth: 1,
  });
  return docs;
});

/** §3.3 item 6: case studies linked to a service via the `service` field. */
export const getCaseStudiesByService = cache(async (service: ServiceSlug, limit: number = 3) => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'case-studies',
    where: { and: [published, { service: { in: [service] } }] },
    sort: 'order',
    limit,
    depth: 1,
  });
  return docs;
});

/** Published case study by slug; in draft mode (preview) the latest draft version instead. */
export const getCaseStudyBySlug = cache(async (slug: string, draft: boolean = false) => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'case-studies',
    where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
    draft,
    limit: 1,
    depth: 1,
  });
  return docs[0] ?? null;
});

export const getAllPublishedCaseStudies = cache(async () => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'case-studies',
    where: published,
    pagination: false,
    depth: 0,
    select: { slug: true, updatedAt: true },
  });
  return docs;
});
