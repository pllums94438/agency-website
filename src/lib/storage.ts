// §5.2, §12: public media URLs on Supabase Storage (S3-compatible). Files are uploaded through
// the S3 API (S3_ENDPOINT, path-style), but read from the bucket's public URL (S3_PUBLIC_URL,
// e.g. https://<project>.supabase.co/storage/v1/object/public/media), so images are served by
// Supabase, not proxied through a Payload function. Pure: used by payload.config.ts and
// next.config.ts, unit-tested.

/** S3_PUBLIC_URL without trailing slashes, or null when unset / not an absolute http(s) URL. */
export function publicMediaBase(value: string | undefined): string | null {
  const base = value?.trim().replace(/\/+$/, '');
  if (!base) return null;
  try {
    const { protocol } = new URL(base);
    return protocol === 'https:' || protocol === 'http:' ? base : null;
  } catch {
    return null;
  }
}

/** Public URL of a stored file: `<base>/<prefix>/<filename>`, each path segment encoded. */
export function publicFileURL(
  base: string,
  { filename, prefix }: { filename: string; prefix?: string },
) {
  const segments = [...(prefix ?? '').split('/'), filename].filter(Boolean);
  return [base, ...segments.map(encodeURIComponent)].join('/');
}

/** next/image `remotePatterns` entry that allows exactly the public media path. */
export function publicMediaPattern(base: string | null) {
  if (!base) return null;
  const url = new URL(base);
  return {
    protocol: url.protocol.replace(':', '') as 'http' | 'https',
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
    pathname: `${url.pathname.replace(/\/+$/, '')}/**`,
  };
}
