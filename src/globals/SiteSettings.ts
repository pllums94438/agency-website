import type { GlobalConfig } from 'payload';

import { revalidateGlobalsAfterChange } from '@/hooks/payload/revalidateGlobals';
import { anyone, isAdmin } from '@/lib/access';
import { socialsField } from '@/lib/fields';

// §5.9. Empty values fall back to src/content/site.ts at runtime.
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobalsAfterChange] },
  fields: [
    { name: 'siteName', type: 'text' },
    { name: 'tagline', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'logoDark', type: 'upload', relationTo: 'media' },
    { name: 'contactEmail', type: 'email' },
    { name: 'bookingUrl', type: 'text', admin: { description: 'Cal.com booking link' } },
    socialsField,
    {
      name: 'defaultSeo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text' },
        { name: 'metaDescription', type: 'textarea' },
        { name: 'ogImage', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'announcementBar',
      type: 'group',
      fields: [
        { name: 'enabled', type: 'checkbox' },
        { name: 'text', type: 'text' },
        { name: 'link', type: 'text' },
      ],
    },
  ],
};
