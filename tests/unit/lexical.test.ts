import { describe, expect, it } from 'vitest';

import { createHeadingIds, extractToc, lexicalText, slugify } from '@/lib/lexical';

const text = (t: string) => ({ type: 'text', text: t });
const heading = (tag: string, t: string) => ({ type: 'heading', tag, children: [text(t)] });
const paragraph = (t: string) => ({ type: 'paragraph', children: [text(t)] });

describe('slugify', () => {
  it('lowercases and dashes', () => expect(slugify('Why it matters?')).toBe('why-it-matters'));
  it('strips accents', () => expect(slugify('Café déjà vu')).toBe('cafe-deja-vu'));
  it('trims dashes', () => expect(slugify('  --Hello--  ')).toBe('hello'));
});

describe('createHeadingIds', () => {
  it('dedupes in order', () => {
    const next = createHeadingIds();
    expect([next('Intro'), next('Intro'), next('Other'), next('Intro')]).toEqual([
      'intro',
      'intro-2',
      'other',
      'intro-3',
    ]);
  });
  it('falls back for empty text', () => expect(createHeadingIds()('!!!')).toBe('section'));
});

describe('lexicalText', () => {
  it('joins nested text', () =>
    expect(lexicalText({ root: { children: [paragraph('a'), heading('h2', 'b')] } })).toBe('a b'));
});

describe('extractToc', () => {
  it('lists H2/H3 with ids that account for H4s and duplicates', () => {
    const content = {
      root: {
        children: [
          heading('h2', 'Setup'),
          paragraph('x'),
          heading('h3', 'Details'),
          heading('h4', 'Setup'),
          heading('h2', 'Setup'),
        ],
      },
    };
    expect(extractToc(content)).toEqual([
      { id: 'setup', text: 'Setup', level: 2 },
      { id: 'details', text: 'Details', level: 3 },
      { id: 'setup-3', text: 'Setup', level: 2 },
    ]);
  });
  it('handles empty content', () => expect(extractToc(null)).toEqual([]));
});
