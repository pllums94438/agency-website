'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useRef, type ReactNode } from 'react';

import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

interface SmoothScrollProviderProps {
  children: ReactNode;
}

// §6.3, R7: one Lenis instance driven by the GSAP ticker and synced to ScrollTrigger. Lives only
// in the (frontend) layout, so /admin never gets it (R11). `gsap.matchMedia` keeps it off under
// reduced motion from the first frame (a hook would read `false` during hydration) and tears it
// down if the OS setting changes mid-session.
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstPathRef = useRef(pathname);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // `anchors`: in-page links scroll through Lenis, which honours each target's
      // scroll-margin-top (headings clear the sticky navbar with `scroll-mt-24`).
      const lenis = new Lenis({ autoRaf: false, anchors: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenisRef.current = lenis;

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    });
    return () => mm.revert();
  });

  // New route: start at the top and re-measure every trigger (R7). Skipped on the first render so
  // hash links and the browser's scroll restoration still work on load.
  useGSAP(
    () => {
      if (pathname === firstPathRef.current) return;
      firstPathRef.current = '';
      lenisRef.current?.scrollTo(0, { immediate: true });
      ScrollTrigger.refresh();
    },
    { dependencies: [pathname] },
  );

  return children;
}
