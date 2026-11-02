'use client';

import { Canvas } from '@react-three/fiber';
import { lazy, Suspense, useState, type RefObject } from 'react';

import { CAMERA_FOV, CAMERA_Z } from '@/components/three/camera';
import { readSceneColors } from '@/components/three/colors';
import { HeroScene } from '@/components/three/HeroScene';

// Dev-only fps panel (`/?fps`); the ternary folds away in production builds, import included.
const DevStats =
  process.env.NODE_ENV === 'development' ? lazy(() => import('@/components/three/DevStats')) : null;

interface SceneCanvasProps {
  /** Scroll progress through the hero's exit range (0 → 1), written by HeroSceneLoader. */
  exit: RefObject<number>;
}

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through; DPR capped at 1.75. Colours are read once.
export function SceneCanvas({ exit }: SceneCanvasProps) {
  const [colors] = useState(readSceneColors);
  const [showStats] = useState(() => DevStats !== null && window.location.search.includes('fps'));

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
      style={{ pointerEvents: 'none' }}
    >
      <HeroScene colors={colors} exit={exit} />
      {showStats && DevStats && (
        <Suspense fallback={null}>
          <DevStats />
        </Suspense>
      )}
    </Canvas>
  );
}
