import { describe, expect, it } from 'vitest';

import { countDecimals, formatCount } from '@/lib/counter';

describe('countDecimals', () => {
  it('is 0 for integers', () => {
    expect(countDecimals(48)).toBe(0);
    expect(countDecimals(0)).toBe(0);
    expect(countDecimals(-12)).toBe(0);
  });

  it('counts fractional digits', () => {
    expect(countDecimals(99.9)).toBe(1);
    expect(countDecimals(2.25)).toBe(2);
  });

  it('caps float noise', () => {
    expect(countDecimals(0.1 + 0.2)).toBe(3);
  });

  it('is 0 for non-finite values', () => {
    expect(countDecimals(Number.NaN)).toBe(0);
    expect(countDecimals(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('formatCount', () => {
  it('groups thousands', () => {
    expect(formatCount(1200, 0)).toBe('1,200');
  });

  it('keeps the final value’s decimals on every frame', () => {
    expect(formatCount(0, 1)).toBe('0.0');
    expect(formatCount(42.04, 1)).toBe('42.0');
    expect(formatCount(99.9, 1)).toBe('99.9');
  });

  it('rounds intermediate frames to whole numbers for integer stats', () => {
    expect(formatCount(47.6, 0)).toBe('48');
  });
});
