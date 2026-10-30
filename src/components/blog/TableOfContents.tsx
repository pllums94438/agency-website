import { blogPost } from '@/content/pages';
import type { TocEntry } from '@/lib/lexical';
import { cn } from '@/lib/utils';

interface TableOfContentsProps {
  entries: TocEntry[];
}

// §10 Phase 3: TOC from H2/H3. Plain anchor links, no scroll-spy JS.
export function TableOfContents({ entries }: TableOfContentsProps) {
  if (entries.length === 0) return null;

  return (
    <nav aria-label={blogPost.tocTitle} className="text-sm">
      <p className="font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
        {blogPost.tocTitle}
      </p>
      <ol className="mt-4 flex flex-col gap-2.5 border-l border-border">
        {entries.map((entry) => (
          <li key={entry.id} className={cn(entry.level === 3 ? 'pl-7' : 'pl-4')}>
            <a
              href={`#${entry.id}`}
              className="-ml-px block border-l border-transparent pl-0 text-pretty text-fg-muted transition-colors hover:text-fg"
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
