import { ArrowRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { MobileMenu } from '@/components/layout/MobileMenu';
import { Button } from '@/components/ui/button';
import { site } from '@/content/site';
import { mediaImage } from '@/lib/media';
import { getSiteConfig } from '@/lib/queries/globals';

export async function Navbar() {
  const { name, logo: logoDoc, headerLinks, announcement } = await getSiteConfig();
  const logo = mediaImage(logoDoc);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      {announcement && (
        <div className="border-b border-border bg-surface text-sm">
          <div className="container-page flex items-center justify-center gap-2 py-2 text-center">
            {announcement.link ? (
              <Link
                href={announcement.link}
                className="inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
              >
                {announcement.text}
                <ArrowRightIcon className="size-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <p className="text-fg-muted">{announcement.text}</p>
            )}
          </div>
        </div>
      )}
      <nav
        aria-label="Main"
        className="container-page flex h-16 items-center justify-between gap-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
        >
          {logo ? (
            <Image
              src={logo.src}
              alt={logo.alt || name}
              width={logo.width}
              height={logo.height}
              className="h-7 w-auto"
              priority
            />
          ) : (
            name
          )}
        </Link>
        <ul className="hidden items-center gap-8 text-sm text-fg-muted md:flex">
          {headerLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-colors hover:text-fg">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Button asChild size="cta" className="hidden md:inline-flex">
            <Link href={site.cta.href}>{site.cta.label}</Link>
          </Button>
          <MobileMenu name={name} links={headerLinks} cta={site.cta} />
        </div>
      </nav>
    </header>
  );
}
