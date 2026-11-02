'use client';

import { AgentNetwork } from '@/components/three/AgentNetwork';
import type { SceneColors } from '@/components/three/colors';

interface HeroSceneProps {
  colors: SceneColors;
}

// TODO(phase-5 step f): counts from the device tier (high 600 / mid 250).
const NODE_COUNT = 600;
const PARTICLE_COUNT = 60;

// §6.4: the hero scene graph. Unlit materials, so no lights.
export function HeroScene({ colors }: HeroSceneProps) {
  return <AgentNetwork count={NODE_COUNT} particles={PARTICLE_COUNT} colors={colors} />;
}
