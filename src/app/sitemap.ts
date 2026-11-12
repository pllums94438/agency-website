import type { MetadataRoute } from 'next';

import { services } from '@/content/services';
import { getAllPublishedCaseStudies } from '@/lib/queries/caseStudies';
import { getAllPublishedPosts, getCategories } from '@/lib/queries/posts';
import { absoluteUrl } from '@/lib/site-url';

// §9: static routes + published posts, case studies and categories, with lastModified.
// Revalidated by the post/case-study hooks ('/sitemap.xml'). On Vercel that on-demand
// revalidation doesn't reach this route (it works on `next start`), so it also refreshes hourly.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, caseStudies, categories] = await Promise.all([
    getAllPublishedPosts(),
    getAllPublishedCaseStudies(),
    getCategories(),
  ]);

  const staticPaths = ['/', '/services', '/work', '/blog', '/about', '/contact', '/privacy'];
  const latest = (dates: (string | undefined)[]) =>
    dates.filter(Boolean).sort().at(-1) ?? undefined;

  return [
    ...staticPaths.map((path) => ({ url: absoluteUrl(path) })),
    ...services.map(({ slug }) => ({ url: absoluteUrl(`/services/${slug}`) })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updatedAt,
    })),
    ...caseStudies.map((cs) => ({
      url: absoluteUrl(`/work/${cs.slug}`),
      lastModified: cs.updatedAt,
    })),
    ...categories.map((category) => ({
      url: absoluteUrl(`/blog/category/${category.slug}`),
      lastModified: latest(
        posts
          .filter((p) =>
            p.categories?.some((c) => (typeof c === 'object' ? c.id : c) === category.id),
          )
          .map((p) => p.updatedAt),
      ),
    })),
  ];
}
