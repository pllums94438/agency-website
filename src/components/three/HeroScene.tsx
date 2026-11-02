'use client';

import { useRef, type RefObject } from 'react';

import { AgentNetwork } from '@/components/three/AgentNetwork';
import type { SceneColors } from '@/components/three/colors';
import { SoftBloom } from '@/components/three/effects/SoftBloom';
import { ExitRig } from '@/components/three/ExitRig';
import type { SceneTier } from '@/components/three/quality';

interface HeroSceneProps {
  tier: SceneTier;
  /** Soft bloom: high tier only, and only while the adaptive quality keeps it on. */
  bloom: boolean;
  colors: SceneColors;
  /** Scroll progress through the hero's exit range (0 → 1), from HeroSceneLoader. */
  exit: RefObject<number>;
}

// §6.4: node count by device tier (low has no canvas at all); particles scale with it.
const DETAIL = {
  high: { nodes: 600, particles: 60 },
  mid: { nodes: 250, particles: 25 },
} as const;

// §6.4: the hero scene graph. Unlit materials, so no lights. Bloom on the high tier only.
export function HeroScene({ tier, bloom, colors, exit }: HeroSceneProps) {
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
      {bloom && <SoftBloom />}
    </>
  );
}
