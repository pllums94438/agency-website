import type { CollectionConfig } from 'payload';

import {
  revalidateMediaAfterChange,
  revalidateMediaAfterDelete,
} from '@/hooks/payload/revalidateRelated';
import { anyone, isAdminOrEditor } from '@/lib/access';

// §5.2. The 4 MB cap is set globally in payload.config.ts (`upload.limits`).
export const Media: CollectionConfig = {
  slug: 'media',
  timestamps: true,
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateMediaAfterChange],
    afterDelete: [revalidateMediaAfterDelete],
  },
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'card', width: 800 },
      { name: 'hero', width: 1600 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'caption', type: 'text' },
  ],
};
