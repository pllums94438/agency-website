'use client';

import { Canvas } from '@react-three/fiber';
import { useState } from 'react';

import { readSceneColors } from '@/components/three/colors';
import { HeroScene } from '@/components/three/HeroScene';

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through; DPR capped at 1.75. Colours are read once.
// TODO(phase-5 step c): frameloop "always" once the network moves (static for now).
export function SceneCanvas() {
  const [colors] = useState(readSceneColors);

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      // A narrow field of view keeps nodes round at the frame edges on wide screens.
      camera={{ position: [0, 0, 13], fov: 35 }}
      style={{ pointerEvents: 'none' }}
    >
      <HeroScene colors={colors} />
    </Canvas>
  );
}
