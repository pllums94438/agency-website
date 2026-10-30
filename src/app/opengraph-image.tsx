import { ImageResponse } from 'next/og';

import { home } from '@/content/home';
import { getSiteConfig } from '@/lib/queries/globals';

// §9 generated fallback OG image at /opengraph-image (§4: app root; inside a route group Next
// serves it at a hashed path instead). ImageResponse
// can't read CSS variables, so these are hex equivalents of the §7 dark tokens (scoped
// exception to rule 11, like src/emails/theme.ts).
const colors = {
  bg: '#0b0d12',
  fg: '#f2f3f7',
  muted: '#9aa0ad',
  brand: '#5b9bff',
  accent: '#2fbfa0',
};

export const alt = 'Site preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  const { name, tagline } = await getSiteConfig();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 80,
        background: `radial-gradient(60% 70% at 85% 0%, ${colors.brand}55, transparent), radial-gradient(40% 50% at 10% 10%, ${colors.accent}33, transparent), ${colors.bg}`,
        color: colors.fg,
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 36, fontWeight: 700 }}
      >
        <div style={{ width: 18, height: 18, borderRadius: 9, background: colors.accent }} />
        {name}
      </div>
      <div
        style={{ display: 'flex', fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 980 }}
      >
        {tagline}
      </div>
      <div style={{ display: 'flex', fontSize: 26, color: colors.muted }}>{home.hero.eyebrow}</div>
    </div>,
    size,
  );
}
