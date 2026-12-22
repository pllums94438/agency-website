import { slugField, type Field, type TextField, type TextFieldSingleValidation } from 'payload';
import { text } from 'payload/shared';

import { reservedSlugError } from '@/lib/slugs';

// Payload ships `slugField`; this file holds fields shared across collections (§4).

/**
 * Payload's built-in slug field plus a reserved-word check (§3.1): slugs that clash with a sibling
 * route (e.g. a post slugged "page" vs /blog/page/[n]) fail with a field error in the admin.
 */
export function reservedSlugField(reserved: readonly string[], useAsSlug?: string) {
  // Reserved-word check first, then Payload's own text validation.
  const validate: TextFieldSingleValidation = (value, options) => {
    const reservedResult = reservedSlugError(value, reserved);
    return reservedResult === true ? text(value, options) : reservedResult;
  };
  return slugField({
    ...(useAsSlug ? { useAsSlug } : {}),
    overrides: (row) => ({
      ...row,
      fields: row.fields.map((field) =>
        'name' in field && field.name === 'slug' && field.type === 'text'
          ? ({ ...field, validate } as TextField) // slug is single-valued (no hasMany)
          : field,
      ),
    }),
  });
}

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
        { label: 'Facebook', value: 'facebook' },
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
