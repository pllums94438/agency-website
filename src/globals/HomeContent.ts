import type { GlobalConfig } from 'payload';

import { revalidateGlobalsAfterChange } from '@/hooks/payload/revalidateGlobals';
import { anyone, isAdmin } from '@/lib/access';

// §5.9
export const HomeContent: GlobalConfig = {
  slug: 'home-content',
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobalsAfterChange] },
  fields: [
    {
      name: 'trustLogos',
      type: 'array',
      fields: [{ name: 'logo', type: 'upload', relationTo: 'media', required: true }],
    },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        // Numeric so the §3.2 counter can animate 0 → value.
        { name: 'value', type: 'number', required: true },
        { name: 'suffix', type: 'text' },
      ],
    },
    { name: 'heroHeadline', type: 'text' },
    { name: 'heroSubheadline', type: 'text' },
  ],
};
