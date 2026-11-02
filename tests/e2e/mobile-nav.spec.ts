import { expect, test } from '@playwright/test';

// Mobile project only (playwright.config.ts): the header links collapse into a sheet.
test.describe('mobile navigation', () => {
  test('opens, traps focus, closes with Esc and navigates', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/');
    // By attribute, not role: Radix hides everything outside the open sheet from the a11y tree.
    const trigger = page.locator('button[aria-label="Open menu"]');
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    // Focus moves into the sheet.
    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    // Header links can come from the navigation global, so pick the /blog link by href.
    await trigger.click();
    await dialog.locator('a[href="/blog"]').click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(dialog).toBeHidden();
    await expect(page.locator('h1')).toBeVisible();
  });

  test('no horizontal scroll at 360px on key pages', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const route of ['/', '/services/ai-agents', '/blog', '/contact']) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });
});
