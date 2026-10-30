// Scoped exception to rule 14: global-not-found bypasses layouts, so it imports the styles and fonts
// itself. It only renders for unmatched URLs, never under /admin (R12 decision).
import '@/styles/globals.css';

import type { Metadata } from 'next';

import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SkipLink } from '@/components/layout/SkipLink';
import { NotFoundContent } from '@/components/sections/shared/NotFoundContent';
import { site } from '@/content/site';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  title: `${site.notFound.eyebrow} | ${site.name}`,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" data-theme="dark" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <Navbar />
        <main id="main" className="flex-1">
          <NotFoundContent />
        </main>
        <Footer />
      </body>
    </html>
  );
}
