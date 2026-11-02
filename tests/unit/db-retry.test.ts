import { describe, expect, it, vi } from 'vitest';

import { fallbackOnError, isConnectionError, retryOnConnectionError } from '@/lib/dbRetry';

const noWait = () => Promise.resolve();

describe('isConnectionError', () => {
  it('recognises the Neon wake-up timeout wrapped in a Drizzle "Failed query"', () => {
    const pgError = new Error('Connection terminated due to connection timeout');
    const wrapped = new Error('Failed query: select "id" from "site_settings"', { cause: pgError });
    expect(isConnectionError(wrapped)).toBe(true);
  });

  it('recognises stale sockets, network errnos and connection SQLSTATEs', () => {
    expect(isConnectionError(new Error('Connection terminated unexpectedly'))).toBe(true);
    expect(isConnectionError(Object.assign(new Error('read'), { code: 'ECONNRESET' }))).toBe(true);
    expect(isConnectionError(Object.assign(new Error('x'), { code: '57P01' }))).toBe(true);
    expect(isConnectionError(Object.assign(new Error('x'), { code: '08006' }))).toBe(true);
  });

  it('ignores ordinary query errors', () => {
    expect(isConnectionError(new Error('relation "posts" does not exist'))).toBe(false);
    expect(isConnectionError(Object.assign(new Error('dup'), { code: '23505' }))).toBe(false);
    expect(isConnectionError('nope')).toBe(false);
  });
});

describe('retryOnConnectionError', () => {
  it('retries exactly once on a connection error, then succeeds', async () => {
    const attempt = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('Connection terminated due to connection timeout'))
      .mockResolvedValueOnce('ok');
    await expect(retryOnConnectionError(attempt, noWait)).resolves.toBe('ok');
    expect(attempt).toHaveBeenCalledTimes(2);
  });

  it('gives up after the single retry', async () => {
    const attempt = vi.fn(() => Promise.reject(new Error('connect ETIMEDOUT')));
    await expect(retryOnConnectionError(attempt, noWait)).rejects.toThrow('ETIMEDOUT');
    expect(attempt).toHaveBeenCalledTimes(2);
  });

  it('does not retry other errors', async () => {
    const attempt = vi.fn(() => Promise.reject(new Error('column "x" does not exist')));
    await expect(retryOnConnectionError(attempt, noWait)).rejects.toThrow('column');
    expect(attempt).toHaveBeenCalledTimes(1);
  });
});

describe('fallbackOnError', () => {
  it('returns the fallback and reports the error instead of throwing', async () => {
    const onError = vi.fn();
    const result = await fallbackOnError(() => Promise.reject(new Error('down')), null, onError);
    expect(result).toBeNull();
    expect(onError).toHaveBeenCalledOnce();
  });

  it('passes successful results through untouched', async () => {
    const onError = vi.fn();
    await expect(fallbackOnError(() => Promise.resolve(42), 0, onError)).resolves.toBe(42);
    expect(onError).not.toHaveBeenCalled();
  });
});
