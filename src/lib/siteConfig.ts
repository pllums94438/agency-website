import { site, type NavColumn, type NavLink, type SocialLink } from '@/content/site';
import type { Media, Navigation, SiteSetting } from '@/types/payload-types';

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

/** site-settings + navigation, each value falling back to src/content/site.ts (§5.9). Either
 * global may be null (database unavailable): the site then renders entirely from site.ts. */
export function buildSiteConfig(
  settings: SiteSetting | null,
  navigation: Navigation | null,
): SiteConfig {
  const bar = settings?.announcementBar;
  return {
    name: settings?.siteName || site.name,
    tagline: settings?.tagline || site.tagline,
    email: settings?.contactEmail || site.email,
    bookingUrl: settings?.bookingUrl || site.bookingUrl,
    logo: asMedia(settings?.logo),
    socials: settings?.socials?.length ? settings.socials : site.socials,
    headerLinks: navigation?.headerLinks?.length ? navigation.headerLinks : site.headerLinks,
    footerColumns: navigation?.footerColumns?.length
      ? navigation.footerColumns.map((column) => ({
          title: column.title,
          links: column.links ?? [],
        }))
      : site.footerColumns,
    announcement: bar?.enabled && bar.text ? { text: bar.text, link: bar.link || '' } : null,
  };
}
