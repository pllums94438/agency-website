import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

import { isSafePath } from '@/lib/secrets';

// §5.5 / C6: GET /api/exit-preview?path=/blog/slug disables draft mode and redirects back.
export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get('path');
  (await draftMode()).disable();
  redirect(isSafePath(path) ? path : '/');
}
