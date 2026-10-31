'use client';

import { m, useMotionValue, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

// Restrained: a few degrees at the edges, and a near-critically damped spring (no overshoot).
const MAX_TILT_DEG = 4;
const SPRING = { stiffness: 220, damping: 30, mass: 1 };

// §3.2 section 3: Motion card tilt toward the pointer on hover. Mouse only (touch and pen don't
// tilt); none under reduced motion.
export function TiltCard({ children, className }: TiltCardProps) {
  const reduced = usePrefersReducedMotion();
  const rotateX = useSpring(useMotionValue(0), SPRING);
  const rotateY = useSpring(useMotionValue(0), SPRING);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-y * 2 * MAX_TILT_DEG);
    rotateY.set(x * 2 * MAX_TILT_DEG);
  }

  function reset() {
    rotateX.set(0);
    rotateY.set(0);
  }

  // Reduced motion: a plain wrapper, so the card carries no transform at all.
  if (reduced) return <div className={cn('h-full', className)}>{children}</div>;

  return (
    <m.div
      className={cn('h-full', className)}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </m.div>
  );
}
