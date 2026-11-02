'use client';

import { Canvas } from '@react-three/fiber';
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react';

import { CAMERA_FOV, CAMERA_Z } from '@/components/three/camera';
import { readSceneColors } from '@/components/three/colors';
import { HeroScene } from '@/components/three/HeroScene';
import type { DeviceTier } from '@/hooks/useDeviceTier';

// Dev-only fps panel (`/?fps`); the ternary folds away in production builds, import included.
const DevStats =
  process.env.NODE_ENV === 'development' ? lazy(() => import('@/components/three/DevStats')) : null;

interface SceneCanvasProps {
  tier: Exclude<DeviceTier, 'low'>;
  /** Scroll progress through the hero's exit range (0 → 1), written by HeroSceneLoader. */
  exit: RefObject<number>;
}

// Device pixel ratio caps: the §6.4 maximum on high, a little lower on mid for headroom.
const DPR = { high: [1, 1.75], mid: [1, 1.5] } as const;

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through. Colours are read once. Rendering stops
// (frameloop "never") while the hero is off-screen.
export function SceneCanvas({ tier, exit }: SceneCanvasProps) {
  const [colors] = useState(readSceneColors);
  const [showStats] = useState(() => DevStats !== null && window.location.search.includes('fps'));
  const [onScreen, setOnScreen] = useState(true);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = wrapper.current?.closest('section');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        frameloop={onScreen ? 'always' : 'never'}
        dpr={[...DPR[tier]]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
        style={{ pointerEvents: 'none' }}
      >
        <HeroScene tier={tier} colors={colors} exit={exit} />
        {showStats && DevStats && (
          <Suspense fallback={null}>
            <DevStats />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
}
