// Slugs that would collide with a sibling route segment (§3.1). Posts live at /blog/[slug] next to
// /blog/page/[n] and /blog/category/…; "page" is reserved everywhere else for future pagination.
export const RESERVED_SLUGS = {
  posts: ['page', 'category'],
  'case-studies': ['page'],
  categories: ['page'],
} as const;

/** Validation result for a slug: true, or an editor-facing error message. */
export function reservedSlugError(value: unknown, reserved: readonly string[]): true | string {
  if (typeof value !== 'string') return true;
  const slug = value.trim().toLowerCase();
  return reserved.includes(slug)
    ? `"${slug}" is reserved because it clashes with a site route. Choose a different slug.`
    : true;
}
