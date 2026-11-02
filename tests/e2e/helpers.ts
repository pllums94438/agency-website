import type { APIRequestContext, Page } from '@playwright/test';

/** §3.1 page routes that exist without CMS data. */
export const STATIC_ROUTES = [
  '/',
  '/services',
  '/services/web-development',
  '/services/ai-agents',
  '/services/ai-solutions',
  '/work',
  '/blog',
  '/about',
  '/contact',
  '/privacy',
];

/** Every page path in /sitemap.xml (static routes + published posts, case studies, categories). */
export async function sitemapPaths(request: APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

/** One CMS route of each kind, from the sitemap (the suite runs on `pnpm seed:test` data). */
export async function cmsSamples(request: APIRequestContext) {
  const paths = await sitemapPaths(request);
  const first = (re: RegExp) => paths.find((p) => re.test(p));
  return {
    post: first(/^\/blog\/(?!category\/|page\/)[^/]+$/),
    caseStudy: first(/^\/work\/[^/]+$/),
    category: first(/^\/blog\/category\/[^/]+$/),
  };
}

/**
 * Records CSP violations (and console errors) on a page. Call before navigating.
 * `securitypolicyviolation` fires for every blocked load, inline script or eval.
 */
export async function watchCsp(page: Page) {
  const violations: string[] = [];
  const consoleErrors: string[] = [];
  await page.exposeFunction('__reportCsp', (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __reportCsp: (v: string) => void }).__reportCsp(
        `${e.effectiveDirective} blocked ${e.blockedURI || '(inline)'} at ${e.sourceFile}:${e.lineNumber}`,
      );
    });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  return { violations, consoleErrors };
}
