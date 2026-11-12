import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';
import path from 'path';
import { fileURLToPath } from 'url';

import { securityHeaders } from './src/lib/security-headers';
import { publicMediaBase, publicMediaPattern } from './src/lib/storage';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// §5.2/§12: uploads served from the public Supabase bucket (S3_PUBLIC_URL) are optimised by
// next/image; nothing else remote is allowed.
const mediaPattern = publicMediaPattern(publicMediaBase(process.env.S3_PUBLIC_URL));

// §9/§12: canonical, OG and sitemap URLs need an absolute origin. Next loads .env before this file,
// so a production build/start without NEXT_PUBLIC_SITE_URL fails here; dev falls back to localhost.
if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error(
    'NEXT_PUBLIC_SITE_URL is not set. Production builds need the absolute site origin ' +
      '(e.g. https://example.com) for canonical URLs, OG images and the sitemap. Set it in .env ' +
      'or the deployment environment (§12).',
  );
}

// Mirrors Payload's 3.92.1 blank template, plus the §11 security headers (static CSP, R4).
const nextConfig: NextConfig = {
  // Branded 404 for unmatched URLs across both root layouts (R12 decision, app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  headers: async () =>
    securityHeaders({
      isDev: process.env.NODE_ENV !== 'production',
      analyticsSrc: process.env.NEXT_PUBLIC_ANALYTICS_SRC,
      s3PublicUrl: process.env.S3_PUBLIC_URL,
      s3Endpoint: process.env.S3_ENDPOINT,
      s3Bucket: process.env.S3_BUCKET,
      s3Region: process.env.S3_REGION,
    }),
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }],
    remotePatterns: mediaPattern ? [mediaPattern] : [],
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
