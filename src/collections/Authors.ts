import { slugField, type CollectionConfig } from 'payload';

import { anyone, isAdminOrEditor } from '@/lib/access';
import { socialsField } from '@/lib/fields';

// §5.3
export const Authors: CollectionConfig = {
  slug: 'authors',
  timestamps: true,
  admin: { useAsTitle: 'name' },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField({ useAsSlug: 'name' }),
    { name: 'role', type: 'text' },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea' },
    socialsField,
  ],
};
