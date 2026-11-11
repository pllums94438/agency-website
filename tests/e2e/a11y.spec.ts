import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test, type TestInfo } from '@playwright/test';

import { cmsSamples, STATIC_ROUTES } from './helpers';

// §10 Phase 6: zero axe violations of impact "serious" or "critical" (WCAG 2.x A/AA rules +
// best practices). Minor/moderate findings are attached to the report, not failed.
const BLOCKING = new Set(['serious', 'critical']);
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function audit(page: Page, route: string, testInfo: TestInfo) {
  await page.goto(route);
  // Reveals are gated (html.js [data-reveal]) until in view: scroll through so all content shows.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const describe = (v: (typeof violations)[number]) =>
    `${route} [${v.impact}] ${v.id}: ${v.help} → ${v.nodes
      .slice(0, 3)
      .map((n) => n.target.join(' '))
      .join(' | ')}`;
  const other = violations.filter((v) => !BLOCKING.has(v.impact ?? '')).map(describe);
  if (other.length) {
    await testInfo.attach(`axe-minor-${route}`, {
      body: other.join('\n'),
      contentType: 'text/plain',
    });
  }
  return violations.filter((v) => BLOCKING.has(v.impact ?? '')).map(describe);
}

test.describe('accessibility (axe)', () => {
  for (const route of [...STATIC_ROUTES, '/blog/page/2', '/does-not-exist']) {
    test(`no serious/critical violations: ${route}`, async ({ page }, testInfo) => {
      const blocking = await audit(page, route, testInfo);
      expect(blocking, blocking.join('\n')).toEqual([]);
    });
  }

  test('no serious/critical violations: CMS detail pages', async ({ page, request }, testInfo) => {
    // Three full audits (scroll + axe) in one test.
    test.setTimeout(150_000);
    const { post, caseStudy, category } = await cmsSamples(request);
    const blocking: string[] = [];
    for (const route of [post, caseStudy, category]) {
      expect(route, 'needs `pnpm seed:test` data in the build').toBeTruthy();
      blocking.push(...(await audit(page, route!, testInfo)));
    }
    expect(blocking, blocking.join('\n')).toEqual([]);
  });
});
