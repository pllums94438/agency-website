import type { GlobalConfig } from 'payload';

import { revalidateGlobalsAfterChange } from '@/hooks/payload/revalidateGlobals';
import { anyone, isAdmin } from '@/lib/access';
import { linkFields } from '@/lib/fields';

// §5.9
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobalsAfterChange] },
  fields: [
    { name: 'headerLinks', type: 'array', fields: linkFields },
    {
      name: 'footerColumns',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'links', type: 'array', fields: linkFields },
      ],
    },
  ],
};
