import { expect, test } from '@playwright/test';

import { cmsSamples, STATIC_ROUTES, watchCsp } from './helpers';

// §11 + §10 Phase 6: headers on frontend responses, and the static CSP blocks nothing the site
// itself needs (GSAP, Lenis, Motion, next/image, the lazy 3D chunk, inline RSC + html.js gate).
const REQUIRED = [
  'content-security-policy',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'strict-transport-security',
];

test.describe('security headers + CSP', () => {
  test('frontend responses carry every §11 header, admin gets its own CSP', async ({ request }) => {
    for (const path of ['/', '/blog', '/services/ai-agents', '/does-not-exist', '/sitemap.xml']) {
      const headers = (await request.get(path)).headers();
      for (const name of REQUIRED) expect(headers[name], `${name} on ${path}`).toBeTruthy();
      expect(headers['content-security-policy'], path).not.toContain('unsafe-eval');
      expect(headers['content-security-policy'], path).toContain("frame-ancestors 'self'");
    }
    const admin = (await request.get('/admin')).headers()['content-security-policy'];
    expect(admin).toContain("frame-src 'self'");
    expect(admin).toContain('unsafe-eval');
  });

  test('no CSP violations or console errors on frontend pages', async ({ page, request }) => {
    const { post, caseStudy, category } = await cmsSamples(request);
    const { violations, consoleErrors } = await watchCsp(page);
    for (const route of [...STATIC_ROUTES, post, caseStudy, category].filter(Boolean) as string[]) {
      await page.goto(route);
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(800);
    }
    expect(violations).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('home: the lazy 3D chunk loads and creates a canvas under the CSP', async ({ page }) => {
    const { violations } = await watchCsp(page);
    // Record a <canvas> even if it is removed again (software renderer → poster, §6.4).
    await page.addInitScript(() => {
      new MutationObserver((records) => {
        for (const r of records) {
          for (const node of r.addedNodes) {
            if (
              node instanceof HTMLElement &&
              (node.matches('canvas') || node.querySelector('canvas'))
            ) {
              document.documentElement.dataset.canvasSeen = 'true';
            }
          }
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/');
    await expect(page.locator('[data-tier]')).not.toHaveAttribute('data-tier', 'low');
    await expect(page.locator('html')).toHaveAttribute('data-canvas-seen', 'true', {
      timeout: 15_000,
    });
    await page.waitForTimeout(2000);
    expect(violations).toEqual([]);
  });
});
