// §3.2 section 7: number formatting shared by the Stats final value and the Counter animation,
// so every frame has the same decimals and grouping as the final value.

const MAX_DECIMALS = 3;

/** Decimal places in `value` (e.g. 99.9 → 1), capped so float noise can't widen the number. */
export function countDecimals(value: number): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
  const [, fraction = ''] = String(value).split('.');
  return Math.min(fraction.length, MAX_DECIMALS);
}

/** `value` with `decimals` places and digit grouping (the site copy is English). */
export function formatCount(value: number, decimals: number): string {
  return new Intl.NumberFormat('en', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
