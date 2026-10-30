import { siteUrl } from '@/lib/site-url';

// §5.5: admin preview + live preview open the site through /api/preview, which checks
// PREVIEW_SECRET and enables Next draft mode. The URL is only ever built for signed-in editors.
export function previewUrl(path: string) {
  const params = new URLSearchParams({ secret: process.env.PREVIEW_SECRET ?? '', path });
  return `${siteUrl}/api/preview?${params}`;
}

export const postPath = (slug?: string | null) => (slug ? `/blog/${slug}` : '/blog');
export const caseStudyPath = (slug?: string | null) => (slug ? `/work/${slug}` : '/work');
