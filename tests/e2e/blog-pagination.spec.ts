import { expect, test } from '@playwright/test';

import { blogPage } from '@/content/pages';

// §3.1: /blog is paginated 9 per page; links are plain anchors (work without JS).
test('blog pagination: page 1 → 2 and back', async ({ page }) => {
  const { label, next, previous } = blogPage.pagination;
  await page.goto('/blog');
  const cards = page.locator(
    'main ul > li a[href^="/blog/"]:not([href*="/category/"]):not([href*="/page/"])',
  );
  await expect(cards).toHaveCount(9);

  const nav = page.getByRole('navigation', { name: label });
  await expect(nav.getByRole('link', { name: '1' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: next }).click();
  await expect(page).toHaveURL(/\/blog\/page\/2$/);
  await expect(nav.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
  await expect(cards.first()).toBeVisible();

  await nav.getByRole('link', { name: previous }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(cards).toHaveCount(9);
});

test('blog pagination works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/blog');
  await page.getByRole('link', { name: blogPage.pagination.next, exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/page\/2$/);
  await context.close();
});
