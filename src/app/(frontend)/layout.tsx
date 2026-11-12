import '@/styles/globals.css';

import type { ReactNode } from 'react';

import { Analytics } from '@/components/layout/Analytics';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SkipLink } from '@/components/layout/SkipLink';
import { SpeedInsights } from '@/components/layout/SpeedInsights';
import { JsonLd } from '@/components/seo/JsonLd';
import { fontVariables } from '@/lib/fonts';
import { JS_GATE_SCRIPT } from '@/lib/js-gate';
import { buildRootMetadata, organizationJsonLd } from '@/lib/seo';
import { MotionProvider } from '@/providers/MotionProvider';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';

// §9: title template `%s | {siteName}` + metadataBase from site-settings / site.ts.
export const generateMetadata = buildRootMetadata;

interface FrontendLayoutProps {
  children: ReactNode;
}

export default async function FrontendLayout({ children }: FrontendLayoutProps) {
  const organization = await organizationJsonLd();

  return (
    // suppressHydrationWarning: the gate script adds `js` to <html> before hydration (§6.5).
    <html lang="en" data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* §6.5: must run before first paint, so a plain inline script (next/script queues inline
            beforeInteractive code until its runtime loads). React renders the constant verbatim. */}
        <script id="js-gate">{JS_GATE_SCRIPT}</script>
      </head>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <JsonLd data={organization} />
        <SmoothScrollProvider>
          <Navbar />
          <main id="main" className="flex-1">
            <MotionProvider>{children}</MotionProvider>
          </main>
          <Footer />
        </SmoothScrollProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
