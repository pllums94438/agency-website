import 'server-only';

import config from '@payload-config';
import { connection } from 'next/server';
import { getPayload, type Payload } from 'payload';

import { fallbackOnError, retryOnConnectionError } from '@/lib/dbRetry';

// Payload's adapter only listens for errors on its first client. An idle pooled connection that
// Neon closes (auto-suspend, laptop sleep) emits "error" on the pool, which would crash the
// process without a listener; pg removes the dead client itself.
const watchedPools = new WeakSet<object>();

function watchPool(payload: Payload) {
  const pool = (
    payload.db as { pool?: { on: (event: 'error', listener: (error: Error) => void) => void } }
  ).pool;
  if (!pool || watchedPools.has(pool)) return;
  watchedPools.add(pool);
  pool.on('error', (error) => {
    payload.logger.warn(`Postgres dropped an idle connection: ${error.message}`);
  });
}

async function payloadClient() {
  const payload = await getPayload({ config });
  watchPool(payload);
  return payload;
}

/** A read with one retry on connection errors (Neon waking up, stale socket after sleep). */
export function withDbRetry<T>(read: (payload: Payload) => Promise<T>): Promise<T> {
  return retryOnConnectionError(async () => read(await payloadClient()));
}

/**
 * For site-wide reads (globals in the layout): never let a database outage crash the site.
 * After the retry, log and return `fallback` (callers then use src/content/site.ts).
 *
 * `connection()` marks the render as request-time: in development the page renders with the
 * fallback; in a production background revalidation Next refuses the now-dynamic render and keeps
 * serving the last good static page, so a database blip never caches fallback branding.
 */
export function withDbFallback<T>(
  label: string,
  read: (payload: Payload) => Promise<T>,
  fallback: T,
) {
  return fallbackOnError(
    () => withDbRetry(read),
    fallback,
    async (error) => {
      console.error(
        `[db] ${label} unavailable, rendering with src/content defaults:`,
        error instanceof Error ? error.message : error,
      );
      await connection();
    },
  );
}
