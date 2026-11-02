'use client';

import { addAfterEffect, addEffect, Canvas } from '@react-three/fiber';
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react';

import { AdaptiveQuality } from '@/components/three/adaptiveQuality';
import { CAMERA_FOV, CAMERA_Z } from '@/components/three/camera';
import { readSceneColors } from '@/components/three/colors';
import { HeroScene } from '@/components/three/HeroScene';
import { QUALITY_LADDER, type SceneTier } from '@/components/three/quality';
import { isSoftwareRenderer, readRenderer } from '@/components/three/softwareRenderer';

// Dev-only fps panel (`/?fps`); the ternary folds away in production builds, import included.
const DevStats =
  process.env.NODE_ENV === 'development' ? lazy(() => import('@/components/three/DevStats')) : null;

// Development only: a forced `?tier=` (useDeviceTier) also keeps the canvas on a software renderer,
// so headless Chromium can render the scene (`pnpm hero:poster`, CSP checks). Folds away in prod.
const forcedTier =
  process.env.NODE_ENV === 'development'
    ? () => new URLSearchParams(window.location.search).has('tier')
    : () => false;

interface SceneCanvasProps {
  tier: SceneTier;
  /** Scroll progress through the hero's exit range (0 → 1), written by HeroSceneLoader. */
  exit: RefObject<number>;
  /** Called when even the cheapest quality step stays under ~20 fps for several seconds. */
  onGiveUp: () => void;
  /** Called once the first frames are on screen (the poster can fade out). */
  onReady: () => void;
}

// §6.4: the <Canvas> wrapper, loaded only through HeroSceneLoader (next/dynamic, ssr: false).
// Transparent so the hero's CSS glow shows through. Colours are read once. Rendering stops
// (frameloop "never") while the hero is off-screen. Adaptive quality (AdaptiveQuality): sustained
// struggling frames drop bloom, then resolution, and only a sustained < 20 fps removes the canvas;
// sustained good frames recover a step. Capped devices (power saver) and one-off hiccups
// (resize, DevTools, tab switch) don't count.
export function SceneCanvas({ tier, exit, onGiveUp, onReady }: SceneCanvasProps) {
  const [colors] = useState(readSceneColors);
  const [showStats] = useState(() => DevStats !== null && window.location.search.includes('fps'));
  const [allowSoftware] = useState(forcedTier);
  const [onScreen, setOnScreen] = useState(true);
  const wrapper = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const quality = QUALITY_LADDER[tier][step];
  const controller = useRef<AdaptiveQuality | null>(null);
  const giveUp = useRef(onGiveUp);

  useEffect(() => {
    giveUp.current = onGiveUp;
  }, [onGiveUp]);

  // Per frame: interval since the previous frame, and main-thread work from frame start to after
  // render (it rises when the GPU falls behind, because the driver stalls the CPU). A tier change
  // remounts this component (the loader keys it by tier), so the controller starts fresh.
  useEffect(() => {
    const adaptive = new AdaptiveQuality(QUALITY_LADDER[tier].length - 1, performance.now());
    controller.current = adaptive;
    let previousStart = 0;
    let start = 0;
    const stopStart = addEffect(() => {
      start = performance.now();
    });
    const stopEnd = addAfterEffect(() => {
      const end = performance.now();
      if (previousStart) {
        const decision = adaptive.frame(start, start - previousStart, end - start);
        if (decision === 'off') giveUp.current();
        else if (decision) setStep(adaptive.current);
      }
      previousStart = start;
    });
    const pause = () => adaptive.pause(performance.now());
    window.addEventListener('resize', pause);
    document.addEventListener('visibilitychange', pause);
    return () => {
      stopStart();
      stopEnd();
      window.removeEventListener('resize', pause);
      document.removeEventListener('visibilitychange', pause);
      controller.current = null;
    };
  }, [tier]);

  // Rendering resumes after the off-screen pause: let it settle before sampling again.
  useEffect(() => {
    if (onScreen) controller.current?.pause(performance.now());
  }, [onScreen]);

  useEffect(() => {
    const hero = wrapper.current?.closest('section');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} data-quality={step} className="relative size-full">
      <Canvas
        frameloop={onScreen ? 'always' : 'never'}
        dpr={quality.dpr}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
        // A software renderer keeps the poster (softwareRenderer.ts). Otherwise, two frames after
        // the renderer exists, the first frame is on screen.
        onCreated={({ gl }) => {
          if (!allowSoftware && isSoftwareRenderer(readRenderer(gl.getContext()))) giveUp.current();
          else requestAnimationFrame(() => requestAnimationFrame(onReady));
        }}
        style={{ pointerEvents: 'none' }}
      >
        <HeroScene tier={tier} bloom={quality.bloom} colors={colors} exit={exit} />
        {showStats && DevStats && (
          <Suspense fallback={null}>
            <DevStats />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
}
