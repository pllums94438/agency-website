import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

import { isSafePath, secretMatches } from '@/lib/secrets';

// §5.5 / C6: GET /api/preview?secret=…&path=/blog/slug enables draft mode and redirects.
// `?preview=true` alone does nothing; the secret is required and the path must stay on-site.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!secretMatches(searchParams.get('secret'), process.env.PREVIEW_SECRET)) {
    return new Response('Invalid preview secret', { status: 401 });
  }
  if (!isSafePath(path)) return new Response('Invalid path', { status: 400 });

  (await draftMode()).enable();
  redirect(path);
}
