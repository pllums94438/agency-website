import type { Media } from '@/types/payload-types';

type ImageSize = keyof NonNullable<Media['sizes']>;

/** Resolves an upload field (id or populated doc) to a renderable image, preferring `size`. */
export function mediaImage(value: number | Media | null | undefined, size?: ImageSize) {
  if (!value || typeof value !== 'object') return null;
  const variant = size ? value.sizes?.[size] : undefined;
  const url = variant?.url || value.url;
  if (!url) return null;
  return {
    src: url,
    alt: value.alt,
    width: variant?.width ?? value.width ?? 1200,
    height: variant?.height ?? value.height ?? 800,
  };
}
