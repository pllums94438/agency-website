'use client';

import { m, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { duration, ease } from '@/lib/motion-tokens';

interface StaggerItemProps {
  children: ReactNode;
  as?: 'li' | 'div';
  className?: string;
}

const ELEMENTS = { li: m.li, div: m.div };

// Keyframe arrays give the start state, so there is no `initial`: SSR HTML stays visible and the
// only hiding is the `html.js [data-reveal]` CSS gate (§6.5, C5).
const FADE_UP: Variants = {
  visible: {
    opacity: [0, 1],
    y: [16, 0],
    transition: { duration: duration.base, ease: [...ease.motion] },
  },
};
const INSTANT: Variants = { visible: { opacity: 1, transition: { duration: 0 } } };

// Hydrated: cancel the CSS no-JS fallback reveal so Motion owns the entrance (globals.css).
function cancelFallback(element: HTMLElement | null) {
  if (element) element.style.animation = 'none';
}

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
