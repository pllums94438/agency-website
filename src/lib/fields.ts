import type { Field } from 'payload';

// Payload ships `slugField`, so this file only holds fields shared across collections (§4).

// §5.5/§5.6: all optional; pages fall back to title/excerpt/cover.
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  fields: [
    { name: 'metaTitle', type: 'text' },
    { name: 'metaDescription', type: 'textarea' },
    { name: 'ogImage', type: 'upload', relationTo: 'media' },
  ],
};

// TODO(spec): platform options are not listed in §5.3/§5.9.
export const socialsField: Field = {
  name: 'socials',
  type: 'array',
  fields: [
    {
      name: 'platform',
      type: 'select',
      required: true,
      options: [
        { label: 'GitHub', value: 'github' },
        { label: 'LinkedIn', value: 'linkedin' },
        { label: 'X', value: 'x' },
        { label: 'Website', value: 'website' },
      ],
    },
    { name: 'url', type: 'text', required: true },
  ],
};

export const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  { name: 'href', type: 'text', required: true },
];
