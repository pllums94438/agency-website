// Canonical site origin: NEXT_PUBLIC_SITE_URL, or localhost outside production (§12).
// Shared by Payload's serverURL, media URLs, metadata and the sitemap.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000')
).replace(/\/$/, '');

/** Absolute URL for a site path. */
export const absoluteUrl = (path: string) =>
  `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
