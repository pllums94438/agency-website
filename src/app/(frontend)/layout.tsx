import '@/styles/globals.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SkipLink } from '@/components/layout/SkipLink';
import { site } from '@/content/site';
import { fontVariables } from '@/lib/fonts';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';

// buildMetadata() (§9) replaces this in Phase 3.
export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.tagline,
};

interface FrontendLayoutProps {
  children: ReactNode;
}

export default function FrontendLayout({ children }: FrontendLayoutProps) {
  return (
    <html lang="en" data-theme="dark" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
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
