import { describe, expect, it } from 'vitest';

import { cn, readingTime } from '@/lib/utils';

describe('readingTime', () => {
  it('returns at least 1 minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('a few words')).toBe(1);
  });

  it('rounds up at 200 words per minute', () => {
    expect(readingTime(Array(200).fill('word').join(' '))).toBe(1);
    expect(readingTime(Array(201).fill('word').join(' '))).toBe(2);
  });

  it('ignores extra whitespace', () => {
    expect(readingTime(`  ${Array(400).fill('word').join('\n\t  ')}  `)).toBe(2);
  });
});

describe('cn', () => {
  it('merges conflicting Tailwind classes, last wins', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('drops falsy values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });
});
