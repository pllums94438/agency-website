import 'server-only';

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// §8: 5 requests / 10 min per IP. Fails open only in development (A21).
let contactLimiter: Ratelimit | null | undefined;

function getContactLimiter() {
  if (contactLimiter !== undefined) return contactLimiter;

  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are required in production',
      );
    }
    console.warn(
      '[ratelimit] Upstash env missing: contact form is NOT rate limited (development only)',
    );
    contactLimiter = null;
    return contactLimiter;
  }

  contactLimiter = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(5, '10 m'),
    prefix: 'ratelimit:contact',
  });
  return contactLimiter;
}

export async function limitContact(identifier: string) {
  const limiter = getContactLimiter();
  if (!limiter) return { success: true };
  const { success } = await limiter.limit(identifier);
  return { success };
}

/** First hop of x-forwarded-for (set by Vercel), then x-real-ip. */
export function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'unknown';
}
