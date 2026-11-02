'use client';

import { useRef, type RefObject } from 'react';

import { AgentNetwork } from '@/components/three/AgentNetwork';
import type { SceneColors } from '@/components/three/colors';
import { ExitRig } from '@/components/three/ExitRig';

interface HeroSceneProps {
  colors: SceneColors;
  /** Scroll progress through the hero's exit range (0 → 1), from HeroSceneLoader. */
  exit: RefObject<number>;
}

// TODO(phase-5 step f): counts from the device tier (high 600 / mid 250).
const NODE_COUNT = 600;
const PARTICLE_COUNT = 60;

// §6.4: the hero scene graph. Unlit materials, so no lights.
export function HeroScene({ colors, exit }: HeroSceneProps) {
  const eased = useRef(0);
  return (
    <>
      <ExitRig progressRef={exit} easedRef={eased} />
      <AgentNetwork count={NODE_COUNT} particles={PARTICLE_COUNT} colors={colors} exit={eased} />
    </>
  );
}
