import type {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedHeadingNode,
  SerializedLinkNode,
  SerializedUploadNode,
} from '@payloadcms/richtext-lexical';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as PayloadRichText,
} from '@payloadcms/richtext-lexical/react';
import Image from 'next/image';

import { Callout } from '@/components/blog/Callout';
import { CodeBlock } from '@/components/blog/CodeBlock';
import { createHeadingIds, lexicalText } from '@/lib/lexical';
import { mediaImage } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { Media } from '@/types/payload-types';

type CodeFields = { code: string; language?: string | null };
type CalloutFields = { variant: 'info' | 'warning' | 'tip'; content: string };
type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<CodeFields & { blockType: 'Code' }>
  | SerializedBlockNode<CalloutFields & { blockType: 'callout' }>;

// Internal links point at posts or case studies (§5.5).
function internalHref({ linkNode }: { linkNode: SerializedLinkNode }) {
  const doc = linkNode.fields.doc;
  if (!doc || typeof doc.value !== 'object') return '/';
  const slug = (doc.value as { slug?: string }).slug;
  if (doc.relationTo === 'posts') return `/blog/${slug}`;
  if (doc.relationTo === 'case-studies') return `/work/${slug}`;
  return '/';
}

const HEADING_CLASS = {
  // Long-form posts.
  article: {
    h2: 'mt-14 font-heading text-3xl font-semibold tracking-tight text-balance',
    h3: 'mt-10 font-heading text-2xl font-semibold tracking-tight text-balance',
    h4: 'mt-8 font-heading text-xl font-semibold tracking-tight',
  },
  // Rich text nested under a page's own section titles (e.g. case study challenge/solution).
  compact: {
    h2: 'mt-8 font-heading text-xl font-semibold tracking-tight text-balance',
    h3: 'mt-6 font-heading text-lg font-semibold tracking-tight',
    h4: 'mt-6 font-heading text-base font-semibold tracking-tight',
  },
};

interface RichTextProps {
  data: SerializedEditorState | null | undefined;
  variant?: keyof typeof HEADING_CLASS;
  className?: string;
}

// Lexical → JSX with custom converters (§5.5). Server-rendered only; no client fetching (§9).
export function RichText({ data, variant = 'article', className }: RichTextProps) {
  if (!data) return null;
  // Fresh id sequence per render, in document order, matching extractToc().
  const nextHeadingId = createHeadingIds();

  const converters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({ internalDocToHref: internalHref }),
    heading: ({ node, nodesToJSX }) => {
      const { tag } = node as SerializedHeadingNode;
      const id = nextHeadingId(lexicalText(node).trim());
      const Tag = tag === 'h2' || tag === 'h3' || tag === 'h4' ? tag : 'h2';
      return (
        <Tag id={id} className={cn('scroll-mt-24', HEADING_CLASS[variant][Tag])}>
          {nodesToJSX({ nodes: node.children })}
        </Tag>
      );
    },
    upload: ({ node }) => {
      const image = mediaImage((node as SerializedUploadNode).value as Media, 'hero');
      if (!image) return null;
      return (
        <figure className="my-10">
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(min-width: 1024px) 720px, 100vw"
            className="rounded-xl border border-border"
          />
        </figure>
      );
    },
    blocks: {
      Code: ({ node }) => <CodeBlock code={node.fields.code} language={node.fields.language} />,
      callout: ({ node }) => (
        <Callout variant={node.fields.variant} content={node.fields.content} />
      ),
    },
  });

  return (
    <PayloadRichText
      data={data}
      converters={converters}
      className={cn(
        'max-w-none text-lg leading-relaxed text-fg/85',
        '[&>p]:mt-6 [&>p:first-child]:mt-0',
        '[&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-fg',
        '[&_strong]:font-semibold [&_strong]:text-fg',
        '[&_ol]:mt-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:mt-6 [&_ul]:list-disc [&_ul]:pl-6',
        '[&_li]:mt-2 [&_li]:pl-1 [&_li::marker]:text-fg-muted',
        '[&_blockquote]:mt-8 [&_blockquote]:border-l-2 [&_blockquote]:border-brand [&_blockquote]:pl-5 [&_blockquote]:text-xl [&_blockquote]:text-fg',
        '[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-surface [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:wrap-anywhere',
        '[&_hr]:my-12 [&_hr]:border-border',
        className,
      )}
    />
  );
}
