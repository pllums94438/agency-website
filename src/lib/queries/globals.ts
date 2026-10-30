import 'server-only';

import { cache } from 'react';

import { site, type NavColumn, type NavLink, type SocialLink } from '@/content/site';
import { getPayloadClient } from '@/lib/payload';
import type { Media } from '@/types/payload-types';

export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: 'site-settings', depth: 1 });
});

export const getNavigation = cache(async () => {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: 'navigation', depth: 0 });
});

export const getHomeContent = cache(async () => {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: 'home-content', depth: 1 });
});

export interface SiteConfig {
  name: string;
  tagline: string;
  email: string;
  bookingUrl: string;
  logo: Media | null;
  socials: SocialLink[];
  headerLinks: NavLink[];
  footerColumns: NavColumn[];
  announcement: { text: string; link: string } | null;
}

const asMedia = (value: number | Media | null | undefined) =>
  value && typeof value === 'object' ? value : null;

/** site-settings + navigation, each value falling back to src/content/site.ts (§5.9). */
export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const [settings, navigation] = await Promise.all([getSiteSettings(), getNavigation()]);
  const bar = settings.announcementBar;

  return {
    name: settings.siteName || site.name,
    tagline: settings.tagline || site.tagline,
    email: settings.contactEmail || site.email,
    bookingUrl: settings.bookingUrl || site.bookingUrl,
    logo: asMedia(settings.logo),
    socials: settings.socials?.length ? settings.socials : site.socials,
    headerLinks: navigation.headerLinks?.length ? navigation.headerLinks : site.headerLinks,
    footerColumns: navigation.footerColumns?.length
      ? navigation.footerColumns.map((column) => ({
          title: column.title,
          links: column.links ?? [],
        }))
      : site.footerColumns,
    announcement: bar?.enabled && bar.text ? { text: bar.text, link: bar.link || '' } : null,
  };
});
