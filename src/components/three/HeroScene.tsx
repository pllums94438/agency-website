'use client';

import { useRef, type RefObject } from 'react';

import { AgentNetwork } from '@/components/three/AgentNetwork';
import type { SceneColors } from '@/components/three/colors';
import { ExitRig } from '@/components/three/ExitRig';
import type { DeviceTier } from '@/hooks/useDeviceTier';

interface HeroSceneProps {
  tier: Exclude<DeviceTier, 'low'>;
  colors: SceneColors;
  /** Scroll progress through the hero's exit range (0 → 1), from HeroSceneLoader. */
  exit: RefObject<number>;
}

// §6.4: node count by device tier (low has no canvas at all); particles scale with it.
const DETAIL = {
  high: { nodes: 600, particles: 60 },
  mid: { nodes: 250, particles: 25 },
} as const;

// §6.4: the hero scene graph. Unlit materials, so no lights.
export function HeroScene({ tier, colors, exit }: HeroSceneProps) {
  const eased = useRef(0);
  return (
    <>
      <ExitRig progressRef={exit} easedRef={eased} />
      <AgentNetwork
        count={DETAIL[tier].nodes}
        particles={DETAIL[tier].particles}
        colors={colors}
        exit={eased}
      />
    </>
  );
}
