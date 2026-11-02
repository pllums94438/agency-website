// `pnpm hero:poster`: renders the hero's Agent Network and saves it as the static posters shown on
// low-tier devices and before the canvas mounts (§6.4). Re-run it whenever the --color-3d-* tokens
// or the scene change, so the posters keep matching the live scene.
//
// Two posters (art direction): a landscape one for ≥ 768px and a portrait one for phones, which
// would otherwise download a wide image and show only a narrow slice of it. The phone poster is
// rendered at 1× (≈ 43 KB vs ≈ 127 KB at 2×): it sits faded behind the text, so it can be soft.
//
// Needs `pnpm dev` running: it uses the dev-only `?tier=high` override for the full 600-node look
// with bloom (also at phone width, where the real tier is low). Captures only the network layer:
// text, CSS glow and grid, the fade mask and the dev indicator are removed, and the background is
// transparent, so a poster drops into the same masked layer as the canvas. Captured early, before
// adaptive quality could step down.
import { writeFile } from 'node:fs/promises';

import { chromium, type Browser } from '@playwright/test';
import sharp from 'sharp';

const BASE = process.env.POSTER_BASE_URL ?? 'http://localhost:3000';
// Canvas mounts after idle; give it a couple of seconds of drift, well before the adaptive
// quality's first possible step (3 s settle + 4.5 s sustained window).
const SETTLE_MS = 2500;
// Dark, sparse content: modest quality is visually lossless here and keeps the files small.
const WEBP = { quality: 60, alphaQuality: 50, smartSubsample: true, effort: 6 } as const;

const POSTERS = [
  { output: 'public/images/hero-poster.webp', viewport: { width: 1600, height: 1000 }, scale: 1 },
  {
    output: 'public/images/hero-poster-mobile.webp',
    viewport: { width: 430, height: 932 },
    scale: 1,
  },
];

const CAPTURE_CSS = `
  html, body, main, section { background: transparent !important; }
  section .bg-glow, section .bg-grid, [data-intro], [data-split], [data-poster], nextjs-portal {
    visibility: hidden !important;
  }
  [data-tier] { mask-image: none !important; }
`;

async function capture(browser: Browser, { output, viewport, scale }: (typeof POSTERS)[number]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  try {
    await page.goto(`${BASE}/?tier=high`, { waitUntil: 'networkidle', timeout: 180_000 });
    await page.waitForSelector('section canvas', { timeout: 60_000 });
    await page.mouse.move(0, viewport.height - 1);
    await page.waitForTimeout(SETTLE_MS);
    await page.addStyleTag({ content: CAPTURE_CSS });
    await page.waitForTimeout(300);
    const hero = await page.locator('section:has([data-tier])').boundingBox();
    if (!hero) throw new Error('Hero section not found');
    const png = await page.screenshot({
      omitBackground: true,
      clip: { x: 0, y: hero.y, width: viewport.width, height: Math.round(hero.height) },
    });
    const webp = await sharp(png).webp(WEBP).toBuffer();
    await writeFile(output, webp);
    const { width, height } = await sharp(webp).metadata();
    console.log(`Wrote ${output}: ${width}×${height}, ${(webp.length / 1024).toFixed(1)} KB`);
  } finally {
    await page.close();
  }
}

async function main() {
  const reachable = await fetch(BASE).then(
    (response) => response.ok,
    () => false,
  );
  if (!reachable) throw new Error(`${BASE} is not reachable: start \`pnpm dev\` first.`);
  const browser = await chromium.launch();
  try {
    for (const poster of POSTERS) await capture(browser, poster);
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
