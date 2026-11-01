'use client';

import { m } from 'motion/react';
import type { ReactNode } from 'react';

import { cancelFallback, FADE_UP, INSTANT } from '@/components/motion/revealVariants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface StaggerItemProps {
  children: ReactNode;
  as?: 'li' | 'div';
  className?: string;
}

const ELEMENTS = { li: m.li, div: m.div };

// A child of `Stagger`: fades up 16px when its parent enters the viewport.
export function StaggerItem({ children, as = 'li', className }: StaggerItemProps) {
  const reduced = usePrefersReducedMotion();
  const Element = ELEMENTS[as];

  return (
    <Element
      ref={cancelFallback}
      data-reveal
      className={className}
      variants={reduced ? INSTANT : FADE_UP}
    >
      {children}
    </Element>
  );
}
