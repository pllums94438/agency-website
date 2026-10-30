import '@/styles/globals.css';

import type { ReactNode } from 'react';

import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SkipLink } from '@/components/layout/SkipLink';
import { JsonLd } from '@/components/seo/JsonLd';
import { fontVariables } from '@/lib/fonts';
import { buildRootMetadata, organizationJsonLd } from '@/lib/seo';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';

// §9: title template `%s | {siteName}` + metadataBase from site-settings / site.ts.
export const generateMetadata = buildRootMetadata;

interface FrontendLayoutProps {
  children: ReactNode;
}

export default async function FrontendLayout({ children }: FrontendLayoutProps) {
  const organization = await organizationJsonLd();

  return (
    <html lang="en" data-theme="dark" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <JsonLd data={organization} />
        <SmoothScrollProvider>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
