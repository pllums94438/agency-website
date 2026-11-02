import 'server-only';

import { cache } from 'react';

import { withDbFallback } from '@/lib/queries/db';
import { buildSiteConfig, type SiteConfig } from '@/lib/siteConfig';

export type { SiteConfig } from '@/lib/siteConfig';

// Layout-level globals never crash the site: on a database error they resolve to null and every
// caller falls back to src/content (§5.9).
export const getSiteSettings = cache(() =>
  withDbFallback(
    'site-settings',
    (payload) => payload.findGlobal({ slug: 'site-settings', depth: 1 }),
    null,
  ),
);

export const getNavigation = cache(() =>
  withDbFallback(
    'navigation',
    (payload) => payload.findGlobal({ slug: 'navigation', depth: 0 }),
    null,
  ),
);

export const getHomeContent = cache(() =>
  withDbFallback(
    'home-content',
    (payload) => payload.findGlobal({ slug: 'home-content', depth: 1 }),
    null,
  ),
);

/** site-settings + navigation, each value falling back to src/content/site.ts (§5.9). */
export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const [settings, navigation] = await Promise.all([getSiteSettings(), getNavigation()]);
  return buildSiteConfig(settings, navigation);
});
