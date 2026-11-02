'use client';

import { Canvas } from '@react-three/fiber';
import { lazy, Suspense, useState } from 'react';

import { readSceneColors } from '@/components/three/colors';
import { HeroScene } from '@/components/three/HeroScene';

// Dev-only fps panel (`/?fps`); the ternary folds away in production builds, import included.
const DevStats =
  process.env.NODE_ENV === 'development' ? lazy(() => import('@/components/three/DevStats')) : null;

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through; DPR capped at 1.75. Colours are read once.
export function SceneCanvas() {
  const [colors] = useState(readSceneColors);
  const [showStats] = useState(() => DevStats !== null && window.location.search.includes('fps'));

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      // A narrow field of view keeps nodes round at the frame edges on wide screens.
      camera={{ position: [0, 0, 13], fov: 35 }}
      style={{ pointerEvents: 'none' }}
    >
      <HeroScene colors={colors} />
      {showStats && DevStats && (
        <Suspense fallback={null}>
          <DevStats />
        </Suspense>
      )}
    </Canvas>
  );
}
