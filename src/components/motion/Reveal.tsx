'use client';

import { m } from 'motion/react';
import type { ReactNode } from 'react';

import { cancelFallback, FADE_UP, INSTANT } from '@/components/motion/revealVariants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface RevealProps {
  children: ReactNode;
  className?: string;
}

// §3.2 section 8, §6.1: fades its content up 16px once when it enters the viewport (Motion
// `whileInView`). Under reduced motion it appears instantly.
export function Reveal({ children, className }: RevealProps) {
  const reduced = usePrefersReducedMotion();

  return (
    <m.div
      ref={cancelFallback}
      data-reveal
      className={className}
      variants={reduced ? INSTANT : FADE_UP}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </m.div>
  );
}
