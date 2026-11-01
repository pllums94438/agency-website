'use client';

import { MenuIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { NavLink } from '@/content/site';

interface MobileMenuProps {
  name: string;
  links: NavLink[];
  cta: NavLink;
}

const importSheet = () => import('@/components/layout/MobileMenuSheet');
const MobileMenuSheet = dynamic(() => importSheet().then((module) => module.MobileMenuSheet), {
  ssr: false,
});

// Mobile nav trigger. The sheet (Radix Dialog) is a separate chunk, fetched when the button is
// pressed or focused and mounted open on first click, so it stays out of the first-load JS
// (§10 Phase 5 home JS ceiling).
export function MobileMenu({ name, links, cta }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const preload = () => void importSheet();

  return (
    <>
      <Button
        ref={button}
        variant="ghost"
        size="icon-lg"
        className="md:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={preload}
        onFocus={preload}
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
      >
        <MenuIcon className="size-5" />
      </Button>
      {requested && (
        <MobileMenuSheet
          name={name}
          links={links}
          cta={cta}
          open={open}
          onOpenChange={setOpen}
          returnFocus={button}
        />
      )}
    </>
  );
}
