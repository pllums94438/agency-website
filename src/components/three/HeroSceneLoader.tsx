'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import { HeroPoster } from '@/components/three/HeroPoster';
import { allowSoftwareRenderer, probeSoftwareRenderer } from '@/components/three/softwareRenderer';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';

// The whole 3D stack is a separate lazy chunk, never part of the home bundle (§10 Phase 5).
const SceneCanvas = dynamic(
  () => import('@/components/three/SceneCanvas').then((module) => module.SceneCanvas),
  { ssr: false },
);

// Longest the canvas waits for an idle moment before mounting anyway.
const IDLE_TIMEOUT_MS = 2000;

// §6.4, R9: client-only entry to the 3D hero. Renders the (decorative) poster slot at once, then
// mounts the canvas after the browser is idle, so the headline stays the LCP element. The layer
// never takes pointer events, so it can't block the CTAs. A ScrollTrigger over the hero's exit
// range (A18) feeds the scene's camera dolly and fade through a ref, never React state.
// Low tier (reduced motion, < 768px, ≤ 4 GB or no WebGL2) never mounts the canvas, so no WebGL
// context is created.
export function HeroSceneLoader() {
  const tier = useDeviceTier();
  const lowTier = tier === 'low';
  const [idle, setIdle] = useState(false);
  // Set when even the cheapest quality step ran under ~20 fps for several seconds, or when the
  // browser has no GPU (software WebGL): then the 3D chunk is never loaded.
  const [gaveUp, setGaveUp] = useState(false);
  // The live canvas has drawn its first frames (the poster fades out).
  const [drawing, setDrawing] = useState(false);
  const live = tier !== 'low' && idle && !gaveUp;
  const root = useRef<HTMLDivElement>(null);
  const exit = useRef(0);

  useGSAP(
    () => {
      const hero = root.current?.closest('section');
      if (lowTier || !hero) return;
      // Hero bottom reaches the viewport bottom → hero fully out of view.
      ScrollTrigger.create({
        trigger: hero,
        start: 'bottom bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          exit.current = self.progress;
        },
        onRefresh: (self) => {
          exit.current = self.progress;
        },
      });
    },
    { scope: root, dependencies: [lowTier] },
  );

  useEffect(() => {
    if (lowTier) return;
    const ready = () => {
      if (!allowSoftwareRenderer() && probeSoftwareRenderer()) setGaveUp(true);
      else setIdle(true);
    };
    // Safari has no requestIdleCallback (the DOM types say it always exists).
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(ready, { timeout: IDLE_TIMEOUT_MS });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(ready, 1);
    return () => window.clearTimeout(id);
  }, [lowTier]);

  return (
    <div
      ref={root}
      data-tier={tier}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 mask-fade-scene"
    >
      <HeroPoster hidden={live && drawing} />
      {live && (
        <SceneCanvas
          key={tier}
          tier={tier}
          exit={exit}
          onGiveUp={() => setGaveUp(true)}
          onReady={() => setDrawing(true)}
        />
      )}
    </div>
  );
}
