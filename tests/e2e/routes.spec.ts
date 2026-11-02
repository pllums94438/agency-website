import { expect, test } from '@playwright/test';

import { site } from '@/content/site';

import { cmsSamples, sitemapPaths, STATIC_ROUTES } from './helpers';

// §10 Phase 6: every route returns 200; redirects and 404s behave (§3.1, A20, R12).
test.describe('routes', () => {
  test('every static route returns 200 with a single h1', async ({ page }) => {
    for (const route of STATIC_ROUTES) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator('h1'), route).toHaveCount(1);
    }
  });

  test('every sitemap URL returns 200', async ({ request }) => {
    const paths = await sitemapPaths(request);
    expect(paths.length).toBeGreaterThanOrEqual(STATIC_ROUTES.length);
    for (const path of paths) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });

  test('CMS detail pages render (post, case study, category, page 2)', async ({
    page,
    request,
  }) => {
    const { post, caseStudy, category } = await cmsSamples(request);
    for (const route of [post, caseStudy, category, '/blog/page/2']) {
      expect(route, 'needs `pnpm seed:test` data in the build').toBeTruthy();
      const response = await page.goto(route!);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator('h1'), route).toHaveCount(1);
    }
  });

  test('/blog/page/1 redirects to /blog (A20)', async ({ request, page }) => {
    const response = await request.get('/blog/page/1', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(/\/blog$/);
    await page.goto('/blog/page/1');
    await expect(page).toHaveURL(/\/blog$/);
  });

  test('sitemap.xml, robots.txt and the OG image are served', async ({ request }) => {
    for (const path of ['/sitemap.xml', '/robots.txt', '/opengraph-image']) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /api');
  });

  for (const path of [
    '/does-not-exist',
    '/blog/no-such-post',
    '/work/no-such-case-study',
    '/blog/page/999',
  ]) {
    test(`404 with the branded page: ${path}`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(
        page.getByRole('heading', { level: 1, name: site.notFound.title }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: site.notFound.primary.label })).toBeVisible();
    });
  }
});
