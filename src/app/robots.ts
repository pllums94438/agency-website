import type { MetadataRoute } from 'next';

import { absoluteUrl } from '@/lib/site-url';

// §9: everything is crawlable except the admin and API routes.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
