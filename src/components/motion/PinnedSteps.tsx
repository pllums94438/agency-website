'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';

interface PinnedStepsProps {
  children: ReactNode;
  className?: string;
}

// Scroll distance per step while pinned, as a fraction of the viewport height.
const SCROLL_PER_STEP = 0.6;
// Sticky navbar height (h-16): the section pins just below it.
const NAV_OFFSET = 64;

// §3.2 section 4, §6.2: pins the section on desktop (≥1024px, motion allowed) and advances the
// steps as the user scrolls. Inside the wrapper, each `[data-step]` gets `data-active` once reached
// (CSS mutes the others, colour only) and its `[data-step-fill]` line fills with the scroll.
// gsap.matchMedia reverts everything below 1024px or under reduced motion: a plain grid remains.
export function PinnedSteps({ children, className }: PinnedStepsProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const steps = gsap.utils.toArray<HTMLElement>('[data-step]', root);
        const fills = gsap.utils.toArray<HTMLElement>('[data-step-fill]', root);
        // Pin by the top edge when the section fits below the navbar, else by its bottom edge so
        // nothing is cut off.
        const fits = () => root.offsetHeight <= window.innerHeight - NAV_OFFSET;

        const setReached = (progress: number) => {
          const reached = progress * steps.length;
          steps.forEach((step, index) => step.toggleAttribute('data-active', index <= reached));
        };

        const timeline = gsap.timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: {
            trigger: root,
            start: () => (fits() ? `top top+=${NAV_OFFSET}` : 'bottom bottom'),
            end: () => `+=${steps.length * SCROLL_PER_STEP * window.innerHeight}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => setReached(self.progress),
            onRefresh: (self) => setReached(self.progress),
          },
        });
        fills.forEach((fill) => timeline.fromTo(fill, { scaleX: 0 }, { scaleX: 1 }));
        // Pinned mode for as long as this media query matches, so steps don't mute mid-scroll.
        root.setAttribute('data-pinned', '');
        setReached(timeline.scrollTrigger?.progress ?? 0);

        return () => {
          root.removeAttribute('data-pinned');
          steps.forEach((step) => step.removeAttribute('data-active'));
        };
      });
    },
    { scope },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
