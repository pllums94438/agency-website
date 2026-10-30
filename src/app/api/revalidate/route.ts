import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { isSafePath, secretMatches } from '@/lib/secrets';

// §3.1 / C13: external or manual triggers only (Payload hooks call revalidatePath directly).
// POST { path, type? } with header `x-revalidate-secret: <REVALIDATE_SECRET>`.
const bodySchema = z.object({
  path: z.string().refine(isSafePath),
  type: z.enum(['page', 'layout']).optional(),
});

export async function POST(request: Request) {
  if (!secretMatches(request.headers.get('x-revalidate-secret'), process.env.REVALIDATE_SECRET)) {
    return Response.json({ ok: false }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

  revalidatePath(parsed.data.path, parsed.data.type);
  return Response.json({ ok: true, revalidated: parsed.data.path });
}
