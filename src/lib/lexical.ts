// Helpers for Lexical JSON (Payload rich text): plain text, heading slugs and the post TOC.

/** Every `text` leaf of a Lexical tree, space-joined. Block fields (e.g. code) are skipped. */
export function lexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const { text, children, root } = node as { text?: unknown; children?: unknown; root?: unknown };
  const own = typeof text === 'string' ? text : '';
  const kids = Array.isArray(children) ? children.map(lexicalText).join(' ') : '';
  return [own, kids, root ? lexicalText(root) : ''].filter(Boolean).join(' ');
}

/** URL-safe id for a heading: "Why it matters?" → "why-it-matters". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Hands out unique ids in document order ("intro", "intro-2", …). One per render. */
export function createHeadingIds() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text) || 'section';
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };
}

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

interface HeadingNode {
  type?: string;
  tag?: string;
}

/**
 * H2/H3 entries for the table of contents. Uses the same id sequence as the heading
 * converter (every heading, H2–H4, consumes an id in document order) so links always match.
 */
export function extractToc(content: { root?: { children?: unknown[] } } | null | undefined) {
  const nextId = createHeadingIds();
  const entries: TocEntry[] = [];
  for (const node of content?.root?.children ?? []) {
    const { type, tag } = node as HeadingNode;
    if (type !== 'heading') continue;
    const text = lexicalText(node).trim();
    const id = nextId(text);
    if (tag === 'h2' || tag === 'h3') entries.push({ id, text, level: tag === 'h2' ? 2 : 3 });
  }
  return entries;
}
