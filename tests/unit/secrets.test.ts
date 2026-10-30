import { describe, expect, it } from 'vitest';

import { isSafePath, secretMatches } from '@/lib/secrets';

describe('secretMatches', () => {
  it('matches equal secrets', () => expect(secretMatches('abc123', 'abc123')).toBe(true));
  it('rejects different secrets and lengths', () => {
    expect(secretMatches('abc124', 'abc123')).toBe(false);
    expect(secretMatches('abc', 'abc123')).toBe(false);
  });
  it('never matches when either side is missing', () => {
    expect(secretMatches('', 'abc')).toBe(false);
    expect(secretMatches(null, 'abc')).toBe(false);
    expect(secretMatches('abc', undefined)).toBe(false);
    expect(secretMatches('', '')).toBe(false);
  });
});

describe('isSafePath', () => {
  it.each(['/', '/blog/my-post', '/work/x?draft=1'])('accepts %s', (path) =>
    expect(isSafePath(path)).toBe(true),
  );
  it.each(['//evil.com', 'https://evil.com', 'blog', '/\\evil.com', '/a\nb', '', null, undefined])(
    'rejects %j',
    (path) => expect(isSafePath(path)).toBe(false),
  );
});
