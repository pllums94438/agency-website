// Canonical site origin: NEXT_PUBLIC_SITE_URL, or localhost outside production (§12).
// Shared by Payload's serverURL, media URLs, metadata and the sitemap.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000')
).replace(/\/$/, '');

/** Absolute URL for a site path; already-absolute URLs (e.g. S3 media) pass through. */
export const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
