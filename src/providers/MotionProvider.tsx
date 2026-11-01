'use client';

import { LazyMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface MotionProviderProps {
  children: ReactNode;
}

// Fetched after hydration: until it lands, `m` elements render statically (motion values such as
// tilt and magnetic still apply) and `whileInView` reveals start once it arrives.
const loadFeatures = () => import('@/providers/motionFeatures').then((module) => module.default);

// R13: Motion's DOM animation features, loaded lazily; components use `m.*`. `strict` throws if a
// full `motion.*` component slips in and defeats the lazy bundle.
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
