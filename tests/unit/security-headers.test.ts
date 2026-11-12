import { describe, expect, it } from 'vitest';

import {
  adminCsp,
  analyticsEventOrigins,
  bucketOrigins,
  frontendCsp,
  originOf,
  securityHeaders,
  type SecurityEnv,
} from '@/lib/security-headers';

const prod: SecurityEnv = { isDev: false };

const directive = (csp: string, name: string) =>
  csp
    .split('; ')
    .find((d) => d.startsWith(`${name} `))
    ?.split(' ')
    .slice(1);

describe('originOf', () => {
  it('returns the origin of absolute http(s) URLs only', () => {
    expect(originOf('https://plausible.io/js/script.js')).toBe('https://plausible.io');
    expect(originOf(' https://media.example.com/ ')).toBe('https://media.example.com');
    expect(originOf('')).toBeNull();
    expect(originOf(undefined)).toBeNull();
    expect(originOf('/js/script.js')).toBeNull();
    expect(originOf('javascript:alert(1)')).toBeNull();
  });
});

describe('frontend CSP (§11)', () => {
  it('is the static §11 policy in production', () => {
    const csp = frontendCsp(prod);
    expect(directive(csp, 'default-src')).toEqual(["'self'"]);
    expect(directive(csp, 'script-src')).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directive(csp, 'img-src')).toEqual(["'self'", 'data:', 'blob:']);
    expect(directive(csp, 'connect-src')).toEqual(["'self'"]);
    expect(directive(csp, 'frame-ancestors')).toEqual(["'self'"]);
    expect(directive(csp, 'object-src')).toEqual(["'none'"]);
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).not.toContain('nonce-');
  });

  it('adds the analytics origin to script-src and connect-src, and the media origin to img-src', () => {
    const csp = frontendCsp({
      ...prod,
      analyticsSrc: 'https://plausible.io/js/script.js',
      s3PublicUrl: 'https://media.example.com',
    });
    expect(directive(csp, 'script-src')).toContain('https://plausible.io');
    expect(directive(csp, 'connect-src')).toContain('https://plausible.io');
    expect(directive(csp, 'img-src')).toContain('https://media.example.com');
  });

  it('relaxes only for dev tooling in development', () => {
    const csp = frontendCsp({ isDev: true });
    expect(directive(csp, 'script-src')).toContain("'unsafe-eval'");
    expect(directive(csp, 'connect-src')).toContain('ws:');
  });
});

describe('analytics (Umami Cloud)', () => {
  it('allows the script origin and the event gateway', () => {
    const csp = frontendCsp({ ...prod, analyticsSrc: 'https://cloud.umami.is/script.js' });
    expect(directive(csp, 'script-src')).toContain('https://cloud.umami.is');
    expect(directive(csp, 'connect-src')).toEqual(
      expect.arrayContaining(['https://cloud.umami.is', 'https://gateway.umami.is']),
    );
    expect(analyticsEventOrigins('https://umami.example.com/script.js')).toEqual([
      'https://umami.example.com',
    ]);
    expect(analyticsEventOrigins('')).toEqual([]);
  });
});

describe('admin CSP', () => {
  it('allows what the Payload admin needs', () => {
    const csp = adminCsp({
      ...prod,
      s3PublicUrl: 'https://media.example.com',
      s3Endpoint: 'https://acct.r2.cloudflarestorage.com',
      s3Bucket: 'site-media',
    });
    expect(directive(csp, 'script-src')).toEqual(
      expect.arrayContaining(["'unsafe-eval'", 'https://cdn.jsdelivr.net']),
    );
    expect(directive(csp, 'img-src')).toEqual(
      expect.arrayContaining(['https://www.gravatar.com', 'https://media.example.com']),
    );
    expect(directive(csp, 'frame-src')).toEqual(["'self'"]);
    expect(directive(csp, 'connect-src')).toEqual(
      expect.arrayContaining([
        'https://acct.r2.cloudflarestorage.com',
        'https://site-media.acct.r2.cloudflarestorage.com',
      ]),
    );
  });
});

describe('bucketOrigins', () => {
  it('covers path-style and virtual-hosted URLs, or AWS by region', () => {
    expect(bucketOrigins({ ...prod, s3Bucket: 'b', s3Endpoint: 'https://e.example.com' })).toEqual([
      'https://e.example.com',
      'https://b.e.example.com',
    ]);
    expect(bucketOrigins({ ...prod, s3Bucket: 'b', s3Region: 'eu-west-1' })).toEqual([
      'https://b.s3.eu-west-1.amazonaws.com',
    ]);
    expect(bucketOrigins(prod)).toEqual([]);
  });
});

describe('securityHeaders', () => {
  it('sends the §11 headers everywhere, HSTS in production only', () => {
    const [all] = securityHeaders(prod);
    expect(all.source).toBe('/:path*');
    expect(all.headers.map((h) => h.key)).toEqual([
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Strict-Transport-Security',
      'Content-Security-Policy',
    ]);
    const [dev] = securityHeaders({ isDev: true });
    expect(dev.headers.map((h) => h.key)).not.toContain('Strict-Transport-Security');
  });

  it('orders rules so admin overrides the frontend and our API routes get the strict policy back', () => {
    const rules = securityHeaders(prod);
    expect(rules.map((r) => r.source)).toEqual([
      '/:path*',
      '/admin/:path*',
      '/api/:path*',
      '/api/(contact|revalidate|preview|exit-preview)',
    ]);
    expect(rules[1].headers[0].value).toBe(adminCsp(prod));
    expect(rules[3].headers[0].value).toBe(frontendCsp(prod));
  });
});
