import { describe, expect, it } from 'vitest';

import { RESERVED_SLUGS, reservedSlugError } from '@/lib/slugs';

describe('reservedSlugError', () => {
  it.each(['page', 'category', ' Page '])('rejects reserved post slug %j', (slug) =>
    expect(reservedSlugError(slug, RESERVED_SLUGS.posts)).toMatch(/reserved/),
  );
  it('allows normal slugs', () => {
    expect(reservedSlugError('my-post', RESERVED_SLUGS.posts)).toBe(true);
    expect(reservedSlugError('pages', RESERVED_SLUGS.posts)).toBe(true);
  });
  it('only reserves what each collection clashes with', () => {
    expect(reservedSlugError('category', RESERVED_SLUGS['case-studies'])).toBe(true);
    expect(reservedSlugError('page', RESERVED_SLUGS.categories)).toMatch(/reserved/);
  });
  it('ignores non-string values (other validators handle them)', () =>
    expect(reservedSlugError(undefined, RESERVED_SLUGS.posts)).toBe(true));
});
