// §11, R4: security headers for next.config.ts `headers()`. Pure (env in, headers out) so it is
// unit-tested; next.config.ts imports it relatively. The CSP is static (no nonces), because nonces
// force every route dynamic (§9).

export interface SecurityEnv {
  isDev: boolean;
  /** NEXT_PUBLIC_ANALYTICS_SRC: the analytics script (Umami); see analyticsEventOrigins. */
  analyticsSrc?: string;
  /** S3_PUBLIC_URL: public media origin (img-src). */
  s3PublicUrl?: string;
  /** S3_ENDPOINT / S3_BUCKET / S3_REGION: the admin uploads straight to the bucket (clientUploads). */
  s3Endpoint?: string;
  s3Bucket?: string;
  s3Region?: string;
}

export interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

/** The origin of an absolute http(s) URL, or null for empty / relative / invalid values. */
export function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const { origin, protocol } = new URL(url.trim());
    return protocol === 'https:' || protocol === 'http:' ? origin : null;
  } catch {
    return null;
  }
}

/** Where storage-s3 client uploads PUT to: the endpoint, path-style or virtual-hosted. */
export function bucketOrigins({ s3Endpoint, s3Bucket, s3Region }: SecurityEnv): string[] {
  if (!s3Bucket) return [];
  const endpoint = originOf(s3Endpoint);
  if (!endpoint) {
    return s3Region ? [`https://${s3Bucket}.s3.${s3Region}.amazonaws.com`] : [];
  }
  const { protocol, host } = new URL(endpoint);
  return [endpoint, `${protocol}//${s3Bucket}.${host}`];
}

// Umami Cloud serves its script from cloud.umami.is but sends events to gateway.umami.is (read
// from its script.js). A self-hosted Umami receives events on the script's own origin.
const ANALYTICS_EVENT_HOSTS: Record<string, string> = {
  'https://cloud.umami.is': 'https://gateway.umami.is',
};

/** Origins the analytics script sends events to (connect-src). */
export function analyticsEventOrigins(analyticsSrc: string | undefined): string[] {
  const origin = originOf(analyticsSrc);
  if (!origin) return [];
  return [origin, ANALYTICS_EVENT_HOSTS[origin]].filter((o): o is string => Boolean(o));
}

type Directives = Record<string, (string | null)[]>;

const serialize = (directives: Directives) =>
  Object.entries(directives)
    .map(([name, sources]) => [name, ...new Set(sources.filter(Boolean))].join(' '))
    .join('; ');

/**
 * Frontend policy (§11). 'unsafe-inline' scripts: Next's inline RSC payload and the html.js gate
 * (§6.5). 'unsafe-inline' styles: SSR style attributes (next/image, Motion, GSAP's from-states).
 * Dev adds 'unsafe-eval' (React dev tooling) and ws: (HMR).
 */
export function frontendCsp(env: SecurityEnv): string {
  const analytics = originOf(env.analyticsSrc);
  return serialize({
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", env.isDev ? "'unsafe-eval'" : null, analytics],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', originOf(env.s3PublicUrl)],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...analyticsEventOrigins(env.analyticsSrc), env.isDev ? 'ws:' : null],
    'worker-src': ["'self'", 'blob:'],
    'frame-src': ["'self'"],
    'frame-ancestors': ["'self'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
  });
}

// Payload's code fields load Monaco from jsDelivr (@monaco-editor/loader default), and the
// default user avatar is a Gravatar image.
const MONACO_CDN = 'https://cdn.jsdelivr.net';
const GRAVATAR = 'https://www.gravatar.com';

/**
 * Looser policy for /admin and Payload's /api routes: the admin UI needs 'unsafe-eval', jsDelivr
 * (Monaco) and Gravatar, frames the site for live preview, and uploads straight to the bucket.
 */
export function adminCsp(env: SecurityEnv): string {
  const media = originOf(env.s3PublicUrl);
  return serialize({
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", MONACO_CDN],
    'style-src': ["'self'", "'unsafe-inline'", MONACO_CDN],
    'img-src': ["'self'", 'data:', 'blob:', GRAVATAR, media],
    'font-src': ["'self'", 'data:', MONACO_CDN],
    'connect-src': ["'self'", MONACO_CDN, media, ...bucketOrigins(env), env.isDev ? 'ws:' : null],
    'worker-src': ["'self'", 'blob:'],
    'frame-src': ["'self'"],
    'frame-ancestors': ["'self'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
  });
}

const PERMISSIONS_POLICY = [
  'camera=()',
  'microphone=()',
  'geolocation=()',
  'payment=()',
  'usb=()',
  'browsing-topics=()',
].join(', ');

/**
 * Rules in match order. When several rules match a path, the later one wins for a shared key
 * (Next.js `headers()`), so the admin policy overrides the frontend one under /admin and /api,
 * and our own API routes get the strict policy back.
 */
export function securityHeaders(env: SecurityEnv): HeaderRule[] {
  const csp = (value: string) => ({ key: 'Content-Security-Policy', value });
  const common = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
    ...(env.isDev
      ? []
      : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
  ];
  const frontend = frontendCsp(env);
  const admin = adminCsp(env);
  return [
    { source: '/:path*', headers: [...common, csp(frontend)] },
    { source: '/admin/:path*', headers: [csp(admin)] },
    { source: '/api/:path*', headers: [csp(admin)] },
    { source: '/api/(contact|revalidate|preview|exit-preview)', headers: [csp(frontend)] },
  ];
}
