import { revalidatePath } from 'next/cache';
import type { GlobalAfterChangeHook } from 'payload';

// Globals feed the shared layout (header, footer, home), so any edit revalidates every page.
// Logged decision (Phase 2); honours context.disableRevalidate like the collection hooks (R5).
export const revalidateGlobalsAfterChange: GlobalAfterChangeHook = ({ doc, context }) => {
  if (context.disableRevalidate) return doc;
  revalidatePath('/', 'layout');
  return doc;
};
