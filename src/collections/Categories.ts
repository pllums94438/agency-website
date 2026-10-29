import { slugField, type CollectionConfig } from 'payload';

import { anyone, isAdminOrEditor } from '@/lib/access';

// §5.4
export const Categories: CollectionConfig = {
  slug: 'categories',
  timestamps: true,
  admin: { useAsTitle: 'title' },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'description', type: 'textarea' },
  ],
};
