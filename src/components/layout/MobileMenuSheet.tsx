'use client';

import Link from 'next/link';
import type { RefObject } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { NavLink } from '@/content/site';

export interface MobileMenuSheetProps {
  name: string;
  links: NavLink[];
  cta: NavLink;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Element that gets focus back when the sheet closes (the menu button). */
  returnFocus: RefObject<HTMLButtonElement | null>;
}

// Loaded on first use by MobileMenu (keeps Radix Dialog out of the first-load JS). Radix gives the
// focus trap and Esc to close. There is no Radix trigger, so focus is sent back to the menu button
// explicitly on close (a tap doesn't always focus it).
export function MobileMenuSheet({
  name,
  links,
  cta,
  open,
  onOpenChange,
  returnFocus,
}: MobileMenuSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus.current?.focus();
        }}
        side="right"
        className="w-full border-border bg-bg sm:max-w-sm"
      >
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
