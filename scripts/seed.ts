// `pnpm seed` (§5.4): idempotent. Runs outside Next, so revalidation is disabled (R5).
import config from '@payload-config';
import { getPayload } from 'payload';

const categories = [
  { title: 'AI Agents', slug: 'ai-agents' },
  { title: 'RAG', slug: 'rag' },
  { title: 'Web Development', slug: 'web-development' },
  { title: 'Engineering', slug: 'engineering' },
  { title: 'Company News', slug: 'company-news' },
];

const payload = await getPayload({ config });
const context = { disableRevalidate: true };

for (const category of categories) {
  const { totalDocs } = await payload.count({
    collection: 'categories',
    where: { slug: { equals: category.slug } },
  });
  if (totalDocs > 0) {
    payload.logger.info(`Category exists: ${category.slug}`);
    continue;
  }
  await payload.create({ collection: 'categories', data: category, context });
  payload.logger.info(`Created category: ${category.slug}`);
}

process.exit(0);
