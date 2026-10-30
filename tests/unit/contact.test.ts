import { describe, expect, it } from 'vitest';

import { contactSchema } from '@/schemas/contact';

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: '',
  service: 'ai-agents',
  budget: '$5k–$15k',
  timeline: '1-3 months',
  message: 'We need an agent that answers questions from our docs.',
  website: '',
};

const without = (...keys: (keyof typeof valid)[]) =>
  Object.fromEntries(
    Object.entries(valid).filter(([key]) => !keys.includes(key as keyof typeof valid)),
  );

const errorsFor = (input: unknown) => {
  const result = contactSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('contactSchema (§8)', () => {
  it('accepts a complete submission', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it('treats company and website as optional', () => {
    expect(contactSchema.safeParse(without('company', 'website')).success).toBe(true);
  });

  it.each([
    ['name', { name: 'A' }],
    ['email', { email: 'not-an-email' }],
    ['service', { service: 'cooking' }],
    ['budget', { budget: '$1m' }],
    ['timeline', { timeline: 'yesterday' }],
    ['message', { message: 'too short' }],
  ])('rejects an invalid %s', (field, override) => {
    expect(errorsFor({ ...valid, ...override })).toEqual([field]);
  });

  it('rejects missing selects', () => {
    expect(errorsFor(without('service', 'budget', 'timeline')).sort()).toEqual([
      'budget',
      'service',
      'timeline',
    ]);
  });

  it('passes a filled honeypot through so the route can drop it silently', () => {
    const result = contactSchema.safeParse({ ...valid, website: 'https://spam.example' });
    expect(result.success && result.data.website).toBe('https://spam.example');
  });

  it('trims whitespace', () => {
    const result = contactSchema.safeParse({ ...valid, name: '  Ada  ' });
    expect(result.success && result.data.name).toBe('Ada');
  });
});
