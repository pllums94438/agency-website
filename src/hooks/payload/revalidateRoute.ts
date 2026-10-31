import { revalidatePath } from 'next/cache';

// revalidatePath() route *patterns* match the route file structure, and Next tags every page with
// its file path, route group included (e.g. `/(frontend)/blog/[slug]/page`). A pattern without the
// group, like '/blog/[slug]', matches no page and silently does nothing (Next docs, revalidatePath).
// Concrete paths ('/blog/my-post') and revalidatePath('/', 'layout') are unaffected.
export const FRONTEND_GROUP = '/(frontend)';

/** Revalidate every page built from a (frontend) dynamic route, e.g. '/blog/[slug]'. */
export function revalidateRoutePattern(pattern: `/${string}`) {
  revalidatePath(`${FRONTEND_GROUP}${pattern}`, 'page');
}
