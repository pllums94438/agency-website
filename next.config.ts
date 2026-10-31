import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';
import path from 'path';
import { fileURLToPath } from 'url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// §9/§12: canonical, OG and sitemap URLs need an absolute origin. Next loads .env before this file,
// so a production build/start without NEXT_PUBLIC_SITE_URL fails here; dev falls back to localhost.
if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error(
    'NEXT_PUBLIC_SITE_URL is not set. Production builds need the absolute site origin ' +
      '(e.g. https://example.com) for canonical URLs, OG images and the sitemap. Set it in .env ' +
      'or the deployment environment (§12).',
  );
}

// Mirrors Payload's 3.92.1 blank template. Security headers / CSP (§11) are a Phase 6 task (§10).
const nextConfig: NextConfig = {
  // Branded 404 for unmatched URLs across both root layouts (R12 decision, app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    };
    return webpackConfig;
  },
  turbopack: {
    root: path.resolve(dirname),
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
