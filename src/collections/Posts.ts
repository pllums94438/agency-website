import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  CodeBlock,
  FixedToolbarFeature,
  HeadingFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { slugField, type Block, type CollectionConfig } from 'payload';

import {
  revalidatePostAfterChange,
  revalidatePostAfterDelete,
} from '@/hooks/payload/revalidatePost';
import { isAdminOrEditor, publishedOrAuthenticated } from '@/lib/access';
import { seoField } from '@/lib/fields';
import { readingTime } from '@/lib/utils';

// TODO(spec): §5.5 names a callout block but not its fields.
const Callout: Block = {
  slug: 'callout',
  fields: [
    {
      name: 'variant',
      type: 'select',
      required: true,
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Tip', value: 'tip' },
      ],
    },
    { name: 'content', type: 'textarea', required: true },
  ],
};

const codeLanguages = {
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  python: 'Python',
  bash: 'Bash',
  json: 'JSON',
  sql: 'SQL',
  plaintext: 'Plain text',
};

// Collects every `text` leaf of a Lexical JSON tree.
function lexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const { text, children, root } = node as { text?: unknown; children?: unknown; root?: unknown };
  const own = typeof text === 'string' ? text : '';
  const kids = Array.isArray(children) ? children.map(lexicalText).join(' ') : '';
  return [own, kids, root ? lexicalText(root) : ''].filter(Boolean).join(' ');
}

// §5.5
export const Posts: CollectionConfig = {
  slug: 'posts',
  timestamps: true,
  versions: { drafts: true },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', '_status', 'publishedAt'],
  },
  access: {
    read: publishedOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data.content) data.readingTime = readingTime(lexicalText(data.content));
        if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) {
          data.publishedAt = new Date().toISOString();
        }
        return data;
      },
    ],
    afterChange: [revalidatePostAfterChange],
    afterDelete: [revalidatePostAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    slugField(),
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 220 },
    { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({
        features: () => [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          BoldFeature(),
          ItalicFeature(),
          InlineCodeFeature(),
          LinkFeature(),
          OrderedListFeature(),
          UnorderedListFeature(),
          BlockquoteFeature(),
          UploadFeature(),
          BlocksFeature({
            blocks: [CodeBlock({ languages: codeLanguages, defaultLanguage: 'ts' }), Callout],
          }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
    },
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true },
    { name: 'tags', type: 'array', fields: [{ name: 'tag', type: 'text', required: true }] },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes, computed on save.' },
    },
    seoField,
  ],
};
