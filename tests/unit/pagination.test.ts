import { describe, expect, it } from 'vitest';

import { pageHref, pageItems, parsePageParam } from '@/lib/pagination';

describe('parsePageParam', () => {
  it.each([
    ['1', 1],
    ['2', 2],
    ['10', 10],
  ])('parses %s', (input, expected) => expect(parsePageParam(input)).toBe(expected));

  it.each(['0', '-1', '01', '1.5', 'abc', '', '2e3', '99999999999999999999'])(
    'rejects %j',
    (input) => expect(parsePageParam(input)).toBeNull(),
  );
});

describe('pageHref (A20: page 1 is the base path)', () => {
  it('maps page 1 to the base path', () => expect(pageHref('/blog', 1)).toBe('/blog'));
  it('maps later pages under /page/n', () => {
    expect(pageHref('/blog', 2)).toBe('/blog/page/2');
    expect(pageHref('/blog/category/rag', 3)).toBe('/blog/category/rag/page/3');
  });
});

describe('pageItems', () => {
  it('lists every page up to 7', () => expect(pageItems(2, 3)).toEqual([1, 2, 3]));
  it('adds ellipses around the current page', () =>
    expect(pageItems(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]));
  it('has no leading gap near the start', () => expect(pageItems(1, 10)).toEqual([1, 2, null, 10]));
});
