import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';

import { socialLabels } from '@/content/site';
import { getSiteConfig } from '@/lib/queries/globals';

export async function Footer() {
  const { name, tagline, email, socials, footerColumns } = await getSiteConfig();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Link href="/" className="font-heading text-xl font-semibold tracking-tight">
            {name}
          </Link>
          <p className="mt-4 max-w-sm text-pretty text-fg-muted">{tagline}</p>
          {email && (
            <a
              href={`mailto:${email}`}
              className="mt-6 inline-block font-medium text-fg underline decoration-border underline-offset-4 transition-colors hover:decoration-brand"
            >
              {email}
            </a>
          )}
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-fg/80 transition-colors hover:text-fg">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {name}
          </p>
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-fg"
                  >
                    {socialLabels[social.platform]}
                    <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
