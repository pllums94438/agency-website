import type { GlobalConfig } from 'payload';

import { anyone, isAdmin } from '@/lib/access';
import { linkFields } from '@/lib/fields';

// §5.9
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  access: { read: anyone, update: isAdmin },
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
