import Link from 'next/link';

import { site } from '@/content/site';

// Phase 1: static links from site.ts. The `navigation` global and MobileMenu arrive in Phase 2/3.
export function Navbar() {
  return (
    <header className="border-b border-border">
      <nav
        aria-label="Main"
        className="container-page flex h-16 items-center justify-between gap-6"
      >
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
          {site.name}
        </Link>
        <ul className="hidden items-center gap-6 text-sm text-fg-muted md:flex">
          {site.headerLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-colors hover:text-fg">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
