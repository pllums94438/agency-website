import { describe, expect, it } from 'vitest';

import { site } from '@/content/site';
import { buildSiteConfig } from '@/lib/siteConfig';
import type { Navigation, SiteSetting } from '@/types/payload-types';

describe('buildSiteConfig (§5.9)', () => {
  it('renders entirely from src/content/site.ts when the database is unavailable', () => {
    const config = buildSiteConfig(null, null);
    expect(config).toMatchObject({
      name: site.name,
      tagline: site.tagline,
      email: site.email,
      bookingUrl: site.bookingUrl,
      logo: null,
      socials: site.socials,
      headerLinks: site.headerLinks,
      footerColumns: site.footerColumns,
      announcement: null,
    });
  });

  it('prefers CMS values and falls back per field', () => {
    const settings = { id: 1, siteName: 'From CMS', tagline: '' } as unknown as SiteSetting;
    const navigation = { id: 1, headerLinks: [] } as unknown as Navigation;
    const config = buildSiteConfig(settings, navigation);
    expect(config.name).toBe('From CMS');
    expect(config.tagline).toBe(site.tagline);
    expect(config.headerLinks).toEqual(site.headerLinks);
  });
});
