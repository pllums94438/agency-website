import { defineConfig, devices } from '@playwright/test';

// §10 Phase 6: e2e + axe against a production build (`pnpm build` first; CI does). The suite
// expects `pnpm seed:test` data in the build (≥ 10 posts for pagination, a case study).
const PORT = Number(process.env.E2E_PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Small WSL box / CI runner: a few workers keep the server responsive.
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  timeout: 60_000,
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      testIgnore: /mobile-nav\.spec\.ts/,
    },
    {
      name: 'mobile',
      // Chromium with a phone viewport + touch (Pixel 7 is a Chromium device profile).
      use: { ...devices['Pixel 7'] },
      testMatch: /(mobile-nav|a11y|contact)\.spec\.ts/,
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'pnpm start',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { PORT: String(PORT) },
      },
});
