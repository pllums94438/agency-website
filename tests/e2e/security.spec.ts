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

  // One test per page: each loads, scrolls and settles independently (no shared 60 s budget).
  for (const route of STATIC_ROUTES) {
    test(`no CSP violations or console errors: ${route}`, async ({ page }) => {
      const { violations, consoleErrors } = await watchCsp(page);
      await page.goto(route);
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(800);
      expect(violations).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }

  test('no CSP violations or console errors: CMS detail pages', async ({ page, request }) => {
    const { post, caseStudy, category } = await cmsSamples(request);
    const { violations, consoleErrors } = await watchCsp(page);
    for (const route of [post, caseStudy, category]) {
      expect(route, 'needs `pnpm seed:test` data in the build').toBeTruthy();
      await page.goto(route!);
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(800);
    }
    expect(violations).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('home hero under the CSP: poster on software WebGL, canvas on a GPU (§6.4)', async ({
    page,
  }) => {
    const { violations } = await watchCsp(page);
    const chunks: string[] = [];
    page.on('response', async (response) => {
      if (response.url().includes('/_next/static/chunks/') && response.url().endsWith('.js')) {
        if ((await response.text()).includes('WebGLRenderer')) chunks.push(response.url());
      }
    });
    await page.goto('/');
    const loader = page.locator('[data-tier]');
    await expect(loader).not.toHaveAttribute('data-tier', 'low');
    const software = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
      return !gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    });
    // Past the idle mount (≤ 2 s) plus the canvas's first frames.
    await page.waitForTimeout(5000);
    if (software) {
      await expect(loader.locator('canvas')).toHaveCount(0);
      await expect(loader.locator('[data-poster] img')).toBeVisible();
      expect(chunks, 'the 3D chunk is never fetched on software WebGL').toEqual([]);
    } else {
      await expect(loader.locator('canvas')).toHaveCount(1);
    }
    expect(violations).toEqual([]);
  });
});
