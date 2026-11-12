// §1 field data (Phase 6 deviation: mobile LCP is gated on Speed Insights p75). Vercel serves the
// script and its /vitals endpoint from the site's own origin (CSP 'self'), so this is a plain
// deferred tag: 0 KB of bundled JS, where the @vercel/speed-insights component would add ~3 KB to
// home's first load (301.6 KB, over the 300 KB ceiling). Only on Vercel: elsewhere (local
// `pnpm start`, CI) the path doesn't exist. Attributes mirror @vercel/speed-insights 2.0.0.
export function SpeedInsights() {
  if (process.env.VERCEL !== '1') return null;
  return (
    <script
      defer
      src="/_vercel/speed-insights/script.js"
      data-sdkn="@vercel/speed-insights"
      data-sdkv="2.0.0"
    />
  );
}
