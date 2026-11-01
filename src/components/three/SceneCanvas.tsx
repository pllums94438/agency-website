'use client';

import { Canvas } from '@react-three/fiber';

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through; DPR capped at 1.75.
export function SceneCanvas() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 10], fov: 45 }}
      style={{ pointerEvents: 'none' }}
    />
  );
}
