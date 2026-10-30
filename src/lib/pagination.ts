// §3.1 pagination helpers shared by /blog/page/[n] and /blog/category/[slug]/page/[n].

/** Parses a `[n]` route param: a positive integer without leading zeros, else null. */
export function parsePageParam(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : null;
}

/** Page 1 lives at the base path (A20); later pages at `${base}/page/${n}`. */
export function pageHref(basePath: string, page: number) {
  return page <= 1 ? basePath : `${basePath}/page/${page}`;
}

/** Page numbers to render, with `null` for an ellipsis gap. Shows all pages up to 7. */
export function pageItems(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((page, index) =>
    index > 0 && page - sorted[index - 1] > 1 ? [null, page] : [page],
  );
}
