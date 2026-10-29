import { slugField, type CollectionConfig } from 'payload';

import { serviceOptions } from '@/content/services';
import {
  revalidateCaseStudyAfterChange,
  revalidateCaseStudyAfterDelete,
} from '@/hooks/payload/revalidateCaseStudy';
import { isAdminOrEditor, publishedOrAuthenticated } from '@/lib/access';
import { seoField } from '@/lib/fields';

// §5.6
export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  timestamps: true,
  versions: { drafts: true },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'featured', '_status'],
  },
  defaultSort: 'order',
  access: {
    read: publishedOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateCaseStudyAfterChange],
    afterDelete: [revalidateCaseStudyAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'client', type: 'text' },
    { name: 'service', type: 'select', hasMany: true, options: serviceOptions },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'gallery',
      type: 'array',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
    { name: 'challenge', type: 'richText' },
    { name: 'solution', type: 'richText' },
    {
      name: 'results',
      type: 'array',
      fields: [
        { name: 'metric', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    { name: 'techStack', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    { name: 'liveUrl', type: 'text' },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', admin: { position: 'sidebar' } },
    seoField,
  ],
};
