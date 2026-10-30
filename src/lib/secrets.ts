import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Constant-time comparison of a provided secret with the expected one. Both sides are hashed
 * first so differing lengths don't leak through timing. An unset expected secret never matches.
 */
export function secretMatches(provided: string | null | undefined, expected: string | undefined) {
  if (!provided || !expected) return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}

/**
 * Accepts only same-site absolute paths ("/blog/x"), so redirects can't leave the site:
 * rejects protocol-relative "//evil.com", backslash tricks and full URLs.
 */
export function isSafePath(path: string | null | undefined): path is string {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('\\') &&
    !/[\u0000-\u001f]/.test(path)
  );
}
