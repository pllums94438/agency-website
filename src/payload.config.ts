import { postgresAdapter } from '@payloadcms/db-postgres';
import { resendAdapter } from '@payloadcms/email-resend';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import path from 'path';
import { buildConfig, type EmailAdapter } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

import { site } from '@/content/site';
import { assertNotProductionDb } from '@/lib/dbGuard';
import { siteUrl } from '@/lib/site-url';
import { publicFileURL, publicMediaBase } from '@/lib/storage';

import { Authors } from './collections/Authors';
import { CaseStudies } from './collections/CaseStudies';
import { Categories } from './collections/Categories';
import { Leads } from './collections/Leads';
import { Media } from './collections/Media';
import { Posts } from './collections/Posts';
import { Users } from './collections/Users';
import { HomeContent } from './globals/HomeContent';
import { Navigation } from './globals/Navigation';
import { SiteSettings } from './globals/SiteSettings';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// §5.2: uploads capped at 4 MB (Vercel's request body limit is ~4.5 MB).
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

// `payload migrate*` uses the direct Neon URL; the app uses the pooled one (§12).
// Payload sets PAYLOAD_MIGRATING only after the config is evaluated, so check argv.
const isMigrating = process.argv.some((arg) => arg === 'migrate' || arg.startsWith('migrate:'));
const connectionString =
  (isMigrating && process.env.DATABASE_URL_DIRECT) || process.env.DATABASE_URL || '';

// Dev server, seed scripts and the CLI never reach production unless NODE_ENV=production, and
// destructive migrate commands never do (PRODUCTION_DB_ENDPOINT, src/lib/dbGuard.ts).
assertNotProductionDb({
  urls: [process.env.DATABASE_URL, process.env.DATABASE_URL_DIRECT],
  productionEndpoint: process.env.PRODUCTION_DB_ENDPOINT,
  nodeEnv: process.env.NODE_ENV,
  argv: process.argv,
});

const mediaPublicBase = publicMediaBase(process.env.S3_PUBLIC_URL);

// Payload's own emails (password reset etc.) go through Resend. Without RESEND_API_KEY
// (local dev) emails are logged instead, so nothing crashes and Payload doesn't warn.
const emailFrom = { defaultFromAddress: process.env.EMAIL_FROM || '', defaultFromName: site.name };

const consoleEmailAdapter: EmailAdapter = ({ payload }) => ({
  name: 'console',
  ...emailFrom,
  sendEmail: async (message) => {
    payload.logger.info(`Email not sent (no RESEND_API_KEY): "${message.subject}" → ${message.to}`);
  },
});

const email = process.env.RESEND_API_KEY
  ? resendAdapter({ apiKey: process.env.RESEND_API_KEY, ...emailFrom })
  : consoleEmailAdapter;

// Payload uses this for absolute URLs (e.g. password-reset links) and the CSRF allowlist.
const serverURL = siteUrl;

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    // §5.5 live preview breakpoints (the per-collection URL lives on Posts/CaseStudies).
    livePreview: {
      breakpoints: [
        { name: 'mobile', label: 'Mobile', width: 375, height: 667 },
        { name: 'tablet', label: 'Tablet', width: 768, height: 1024 },
        { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Authors, Categories, Posts, CaseStudies, Leads],
  globals: [SiteSettings, Navigation, HomeContent],
  editor: lexicalEditor(),
  email,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'types/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString,
      // Neon drops idle connections (pooler timeout, compute auto-suspend) and a laptop sleep leaves
      // sockets dead. Release idle connections early and recycle every connection after a few
      // minutes, so none outlives a suspend. The connect timeout covers a Neon cold start (a few
      // seconds, occasionally ~10 s); lib/queries/db.ts retries a read once on connection errors.
      idleTimeoutMillis: 10_000,
      maxLifetimeSeconds: 300,
      connectionTimeoutMillis: 15_000,
      keepAlive: true,
    },
    // §5.10: push in development only; production applies committed migrations.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  upload: {
    limits: { fileSize: MAX_UPLOAD_BYTES },
  },
  sharp,
  plugins: [
    // Production media on Supabase Storage through its S3 API (§5.2); local disk without S3_BUCKET.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Keep the schema identical whether or not the plugin is enabled, so dev migrations match prod.
      alwaysInsertFields: true,
      clientUploads: true,
      // Media is public (A14): with S3_PUBLIC_URL, file URLs point at the public bucket instead of
      // being streamed through /api/media/file. Without it, Payload proxies reads.
      collections: {
        media: mediaPublicBase
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                publicFileURL(mediaPublicBase, { filename, prefix }),
            }
          : true,
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
        // Supabase's S3 endpoint is path-style only (`<endpoint>/<bucket>/<key>`).
        forcePathStyle: true,
        // Newer AWS SDKs add CRC checksums to every request by default; send them only when an
        // operation requires them, for S3-compatible providers.
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
});
