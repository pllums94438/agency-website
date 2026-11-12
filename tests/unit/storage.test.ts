import { describe, expect, it } from 'vitest';

import { publicFileURL, publicMediaBase, publicMediaPattern } from '@/lib/storage';

const BASE = 'https://abcd1234.supabase.co/storage/v1/object/public/media';

describe('publicMediaBase', () => {
  it('normalises S3_PUBLIC_URL and rejects unusable values', () => {
    expect(publicMediaBase(`${BASE}/`)).toBe(BASE);
    expect(publicMediaBase(`  ${BASE}  `)).toBe(BASE);
    expect(publicMediaBase('')).toBeNull();
    expect(publicMediaBase(undefined)).toBeNull();
    expect(publicMediaBase('media')).toBeNull();
    expect(publicMediaBase('ftp://x/y')).toBeNull();
  });
});

describe('publicFileURL', () => {
  it('builds <base>/<prefix>/<filename> with encoded segments', () => {
    expect(publicFileURL(BASE, { filename: 'cover-800x450.webp' })).toBe(
      `${BASE}/cover-800x450.webp`,
    );
    expect(publicFileURL(BASE, { filename: 'a b.png', prefix: 'posts/2026' })).toBe(
      `${BASE}/posts/2026/a%20b.png`,
    );
    expect(publicFileURL(BASE, { filename: 'x.png', prefix: '' })).toBe(`${BASE}/x.png`);
  });
});

describe('publicMediaPattern', () => {
  it('allows exactly the public bucket path for next/image', () => {
    expect(publicMediaPattern(BASE)).toEqual({
      protocol: 'https',
      hostname: 'abcd1234.supabase.co',
      pathname: '/storage/v1/object/public/media/**',
    });
    expect(publicMediaPattern(null)).toBeNull();
  });
});
