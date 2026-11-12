const src = process.env.NEXT_PUBLIC_ANALYTICS_SRC?.trim();
// Umami website ID (§12 keeps the variable name NEXT_PUBLIC_ANALYTICS_DOMAIN).
const websiteId = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN?.trim();

// §2 cookieless analytics (Umami Cloud). A plain deferred tag, not next/script: next/script is a
// client component and added ~6 KB to home's first load (304.8 KB, over the 300 KB ceiling).
// `defer` keeps it off the parser's critical path. Renders nothing until both variables are set.
// Frontend layout only, never /admin (§16).
export function Analytics() {
  if (!src || !websiteId) return null;
  return <script defer src={src} data-website-id={websiteId} />;
}
