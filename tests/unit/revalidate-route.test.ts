import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

import { revalidatePath } from 'next/cache';

import { revalidateRoutePattern } from '@/hooks/payload/revalidateRoute';

describe('revalidateRoutePattern', () => {
  beforeEach(() => vi.mocked(revalidatePath).mockClear());

  it('prefixes the (frontend) route group so the pattern matches page tags', () => {
    revalidateRoutePattern('/blog/[slug]');
    expect(revalidatePath).toHaveBeenCalledWith('/(frontend)/blog/[slug]', 'page');
  });

  it('handles nested dynamic routes', () => {
    revalidateRoutePattern('/blog/category/[slug]/page/[n]');
    expect(revalidatePath).toHaveBeenCalledWith(
      '/(frontend)/blog/category/[slug]/page/[n]',
      'page',
    );
  });
});
