// `pnpm screenshot [routes...] [--widths=360,1440] [--base=http://localhost:3000]`
// Full-page screenshots into screenshots/ plus a horizontal-overflow check (§7: no horizontal
// scroll at any width). Needs a running server (`pnpm dev` or `pnpm start`). Exits 1 on any
// overflow or HTTP error. Used until the Playwright MCP is available (A25, §14.4).
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const DEFAULT_ROUTES = [
  '/',
  '/services',
  '/services/web-development',
  '/services/ai-agents',
  '/services/ai-solutions',
  '/work',
  '/blog',
  '/blog/category/ai-agents',
  '/about',
  '/contact',
  '/privacy',
  '/does-not-exist',
];

function arg(name: string) {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
}

const base = arg('base') ?? 'http://localhost:3000';
const widths = (arg('widths') ?? '360,1440').split(',').map(Number);
const routes = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const targets = routes.length ? routes : DEFAULT_ROUTES;
const outDir = 'screenshots';

const fileName = (route: string, width: number) =>
  `${route === '/' ? 'home' : route.replace(/^\//, '').replaceAll('/', '-')}@${width}.png`;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const route of targets) {
    const response = await page.goto(base + route, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // Hide the Next dev-indicator badge so it doesn't cover page content.
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    const status = response?.status() ?? 0;
    // Probe routes (/does-not-exist, any /nope slug) must 404; everything else must be 2xx.
    const expect404 = /\/(does-not-exist|nope)$/.test(route);
    const statusOk = expect404 ? status === 404 : status < 400;
    const ok = overflow <= 0 && statusOk;
    if (!ok) failures++;
    await page.screenshot({ path: `${outDir}/${fileName(route, width)}`, fullPage: true });
    console.log(
      `${ok ? 'ok  ' : 'FAIL'} ${String(width).padStart(4)}px  ${status}  overflow ${overflow}px  ${route}`,
    );
  }
  await page.close();
}

await browser.close();
process.exit(failures ? 1 : 0);
