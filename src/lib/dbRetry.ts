// Database resilience helpers (pure: no Payload, no Next), used by lib/queries/db.ts.
// Neon's free tier auto-suspends; the first connection after waking (or after a laptop sleep)
// can time out or hit a dead socket. Those are worth one retry; anything else is not.

// pg / Postgres connection-class SQLSTATEs: 08xxx (connection exception), 57P01–57P03 (admin
// shutdown, crash shutdown, cannot connect now).
const CONNECTION_CODES = /^(08\d{3}|57P0[123])$/;
const CONNECTION_MESSAGE =
  /connection (?:terminated|timeout|refused|ended)|terminating connection|server closed the connection|timeout exceeded when trying to connect|ECONNRESET|ETIMEDOUT|ECONNREFUSED|EPIPE|ENOTFOUND|EAI_AGAIN/i;
const NETWORK_ERRNOS = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EPIPE',
  'ENOTFOUND',
  'EAI_AGAIN',
]);

/** True for connection problems, looking through wrapped errors (Drizzle's "Failed query" keeps
 * the pg error as `cause`). */
export function isConnectionError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; current && typeof current === 'object' && depth < 5; depth++) {
    const { code, message, cause } = current as {
      code?: unknown;
      message?: unknown;
      cause?: unknown;
    };
    if (typeof code === 'string' && (CONNECTION_CODES.test(code) || NETWORK_ERRNOS.has(code))) {
      return true;
    }
    if (typeof message === 'string' && CONNECTION_MESSAGE.test(message)) return true;
    current = cause;
  }
  return false;
}

export const RETRY_DELAY_MS = 750;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs `attempt`; on a connection error waits briefly and tries exactly once more. */
export async function retryOnConnectionError<T>(
  attempt: () => Promise<T>,
  wait: (ms: number) => Promise<unknown> = sleep,
): Promise<T> {
  try {
    return await attempt();
  } catch (error) {
    if (!isConnectionError(error)) throw error;
    await wait(RETRY_DELAY_MS);
    return attempt();
  }
}

/** Runs `attempt`; on any error calls `onError` (logging, cache opt-out) and returns `fallback`. */
export async function fallbackOnError<T>(
  attempt: () => Promise<T>,
  fallback: T,
  onError: (error: unknown) => void | Promise<void>,
): Promise<T> {
  try {
    return await attempt();
  } catch (error) {
    await onError(error);
    return fallback;
  }
}
