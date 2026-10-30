import { describe, expect, it } from 'vitest';

import { absoluteUrl, siteUrl } from '@/lib/site-url';

describe('absoluteUrl', () => {
  it('prefixes site paths', () => expect(absoluteUrl('/blog')).toBe(`${siteUrl}/blog`));
  it('adds a missing leading slash', () => expect(absoluteUrl('blog')).toBe(`${siteUrl}/blog`));
  it('passes absolute URLs through', () =>
    expect(absoluteUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png'));
});
