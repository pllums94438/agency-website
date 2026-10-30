import { siteUrl } from '@/lib/site-url';
import type { Media } from '@/types/payload-types';

type ImageSize = keyof NonNullable<Media['sizes']>;

// Payload returns absolute URLs once serverURL is set; same-origin files become relative so they
// match next.config `images.localPatterns` (/api/media/file/**). S3 URLs stay absolute.
const relativeIfLocal = (url: string) =>
  siteUrl && url.startsWith(`${siteUrl}/`) ? url.slice(siteUrl.length) : url;

/** Resolves an upload field (id or populated doc) to a renderable image, preferring `size`. */
export function mediaImage(value: number | Media | null | undefined, size?: ImageSize) {
  if (!value || typeof value !== 'object') return null;
  const variant = size ? value.sizes?.[size] : undefined;
  const url = variant?.url || value.url;
  if (!url) return null;
  return {
    src: relativeIfLocal(url),
    alt: value.alt,
    width: variant?.width ?? value.width ?? 1200,
    height: variant?.height ?? value.height ?? 800,
  };
}
