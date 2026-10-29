import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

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

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Authors, Categories, Posts, CaseStudies, Leads],
  globals: [SiteSettings, Navigation, HomeContent],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'types/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString },
    // §5.10: push in development only; production applies committed migrations.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  upload: {
    limits: { fileSize: MAX_UPLOAD_BYTES },
  },
  sharp,
  plugins: [
    // Production media on R2/S3 (§5.2); local disk in development.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Keep the schema identical whether or not the plugin is enabled, so dev migrations match prod.
      alwaysInsertFields: true,
      clientUploads: true,
      collections: { media: true },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
});
