'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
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
// TODO(phase-5 step f): full device tiers. Until then: reduced motion or < 768px → no canvas.
export function HeroSceneLoader() {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const lowTier = reduced || mobile;
  const [idle, setIdle] = useState(false);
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
    // Safari has no requestIdleCallback (the DOM types say it always exists).
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: IDLE_TIMEOUT_MS });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setIdle(true), 1);
    return () => window.clearTimeout(id);
  }, [lowTier]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 mask-fade-scene"
    >
      {!lowTier && idle && <SceneCanvas exit={exit} />}
    </div>
  );
}
