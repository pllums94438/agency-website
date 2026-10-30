import type { CollectionConfig } from 'payload';

import { serviceOptions } from '@/content/services';
import { isAdmin } from '@/lib/access';
import { BUDGET_OPTIONS, TIMELINE_OPTIONS } from '@/schemas/contact';

// §5.7. Created only server-side via lib/mutations/leads.ts (overrideAccess); no public access.
// `conversation` is added in Phase 8 by migration (C3).
export const Leads: CollectionConfig = {
  slug: 'leads',
  timestamps: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'service', 'status', 'source', 'createdAt'],
  },
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'company', type: 'text' },
    {
      name: 'service',
      type: 'select',
      options: [...serviceOptions, { label: 'Other', value: 'other' }],
    },
    {
      name: 'budget',
      type: 'select',
      options: [...BUDGET_OPTIONS],
    },
    {
      name: 'timeline',
      type: 'select',
      options: [...TIMELINE_OPTIONS],
    },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'contact-form',
      options: ['contact-form', 'agent'],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: ['new', 'contacted', 'qualified', 'won', 'lost'],
    },
  ],
};
