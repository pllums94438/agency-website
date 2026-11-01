'use client';

import { m, useMotionValue, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
}

// Restrained: a fraction of the pointer offset, capped at a few pixels, and a critically damped
// spring (2·√stiffness ≈ damping), so it settles without overshoot.
const STRENGTH = 0.3;
const MAX_OFFSET_PX = 6;
const SPRING = { stiffness: 300, damping: 35, mass: 1 };

const clamp = (value: number) => Math.max(-MAX_OFFSET_PX, Math.min(MAX_OFFSET_PX, value));

// §3.2 section 9: the CTA drifts toward the pointer while hovered and springs back on leave
// (Motion). Mouse only; touch, pen and keyboard get no movement, and reduced motion renders a
// plain wrapper.
export function MagneticButton({ children, className }: MagneticButtonProps) {
  const reduced = usePrefersReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  if (reduced) return <span className={cn('inline-block', className)}>{children}</span>;

  function handleMove(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(clamp((event.clientX - (rect.left + rect.width / 2)) * STRENGTH));
    y.set(clamp((event.clientY - (rect.top + rect.height / 2)) * STRENGTH));
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <m.span
      className={cn('inline-block', className)}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </m.span>
  );
}
