'use client';

import { MenuIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { NavLink } from '@/content/site';

interface MobileMenuProps {
  name: string;
  links: NavLink[];
  cta: NavLink;
}

// Client leaf: radix Dialog gives focus trap, Esc to close and aria wiring.
export function MobileMenu({ name, links, cta }: MobileMenuProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label="Open menu">
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full border-border bg-bg sm:max-w-sm">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="font-heading text-lg font-semibold tracking-tight">
            {name}
          </SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-1 flex-col px-6">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href} className="border-b border-border">
                <SheetClose asChild>
                  <Link
                    href={link.href}
                    className="block py-4 font-heading text-2xl font-medium tracking-tight transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
          <SheetClose asChild>
            <Button asChild size="cta" className="mt-8 w-full">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
          </SheetClose>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
