'use client';

import { m, stagger as staggerDelay, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { stagger } from '@/lib/motion-tokens';

interface StaggerProps {
  /** `StaggerItem`s. */
  children: ReactNode;
  as?: 'ul' | 'ol' | 'div';
  className?: string;
}

const ELEMENTS = { ul: m.ul, ol: m.ol, div: m.div };

// §3.2 sections 3 and 8: Motion `whileInView` (once) drives the `visible` variant of every
// `StaggerItem` inside, 0.08s apart (§7). Under reduced motion the items appear together, instantly.
export function Stagger({ children, as = 'ul', className }: StaggerProps) {
  const reduced = usePrefersReducedMotion();
  const Element = ELEMENTS[as];
  const variants: Variants = {
    visible: { transition: { delayChildren: reduced ? 0 : staggerDelay(stagger) } },
  };

  return (
    <Element
      className={className}
      variants={variants}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </Element>
  );
}
