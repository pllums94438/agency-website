import type { CollectionConfig } from 'payload';

import {
  revalidateCategoryAfterChange,
  revalidateCategoryAfterDelete,
} from '@/hooks/payload/revalidateRelated';
import { anyone, isAdminOrEditor } from '@/lib/access';
import { reservedSlugField } from '@/lib/fields';
import { RESERVED_SLUGS } from '@/lib/slugs';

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
  hooks: {
    afterChange: [revalidateCategoryAfterChange],
    afterDelete: [revalidateCategoryAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    reservedSlugField(RESERVED_SLUGS.categories),
    { name: 'description', type: 'textarea' },
  ],
};
