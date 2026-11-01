'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// The whole 3D stack is a separate lazy chunk, never part of the home bundle (§10 Phase 5).
const SceneCanvas = dynamic(
  () => import('@/components/three/SceneCanvas').then((module) => module.SceneCanvas),
  { ssr: false },
);

// Longest the canvas waits for an idle moment before mounting anyway.
const IDLE_TIMEOUT_MS = 2000;

// §6.4, R9: client-only entry to the 3D hero. Renders the (decorative) poster slot at once, then
// mounts the canvas after the browser is idle, so the headline stays the LCP element. The layer
// never takes pointer events, so it can't block the CTAs.
// TODO(phase-5 step f): full device tiers. Until then: reduced motion or < 768px → no canvas.
export function HeroSceneLoader() {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const lowTier = reduced || mobile;
  const [idle, setIdle] = useState(false);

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
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 mask-fade-scene">
      {!lowTier && idle && <SceneCanvas />}
    </div>
  );
}
