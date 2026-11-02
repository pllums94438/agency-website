import { expect, type Page, test } from '@playwright/test';

import { contact } from '@/content/contact';

const copy = contact.form;
// Opt-in: E2E_REAL_CONTACT=1 submits to the real /api/contact (creates a lead, sends both emails
// via Resend, uses rate-limit quota). By default the request is intercepted and checked.
const REAL = process.env.E2E_REAL_CONTACT === '1';

async function fillValid(page: Page, email: string) {
  await page.getByLabel(copy.labels.name).fill('E2E Test');
  await page.getByLabel(copy.labels.email).fill(email);
  await page.getByLabel(copy.labels.service).selectOption('ai-agents');
  await page.getByLabel(copy.labels.budget).selectOption('not-sure');
  await page.getByLabel(copy.labels.timeline).selectOption('exploring');
  await page.getByLabel(copy.labels.message).fill('Playwright happy-path check (§10 Phase 6).');
}

test.describe('contact form (§8)', () => {
  test('client validation blocks an empty submit', async ({ page }) => {
    let posted = false;
    await page.route('/api/contact', (route) => {
      posted = true;
      return route.abort();
    });
    await page.goto('/contact');
    await page.getByRole('button', { name: copy.submit }).click();
    await expect(page.getByText(copy.validation.name)).toBeVisible();
    await expect(page.getByText(copy.validation.email)).toBeVisible();
    await expect(page.getByLabel(copy.labels.name)).toHaveAttribute('aria-invalid', 'true');
    expect(posted).toBe(false);
  });

  test('happy path: submits and shows the success state without navigating', async ({ page }) => {
    let body: Record<string, unknown> | undefined;
    if (!REAL) {
      await page.route('/api/contact', async (route) => {
        body = route.request().postDataJSON() as Record<string, unknown>;
        await route.fulfill({ status: 200, json: { ok: true } });
      });
    }
    await page.goto('/contact');
    await fillValid(page, REAL ? 'delivered@resend.dev' : 'e2e@example.com');
    await page.getByRole('button', { name: copy.submit }).click();

    const success = page.getByRole('status');
    await expect(success).toContainText(copy.success.title);
    await expect(success).toBeFocused();
    await expect(page).toHaveURL(/\/contact$/);
    if (!REAL) {
      expect(body).toMatchObject({
        name: 'E2E Test',
        email: 'e2e@example.com',
        service: 'ai-agents',
        budget: 'not-sure',
        timeline: 'exploring',
        website: '',
      });
    }
  });

  test('the server re-validates with the same schema (400, no quota used)', async ({ request }) => {
    const response = await request.post('/api/contact', { data: { name: 'x', email: 'nope' } });
    expect(response.status()).toBe(400);
    const json = (await response.json()) as { errors?: Record<string, string[]> };
    expect(Object.keys(json.errors ?? {})).toEqual(expect.arrayContaining(['name', 'email']));
  });
});
