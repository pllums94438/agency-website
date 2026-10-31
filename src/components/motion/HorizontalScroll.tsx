'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';

interface HorizontalScrollProps {
  children: ReactNode;
  className?: string;
}

// Sticky navbar height (h-16): the row pins in the space below it.
const NAV_OFFSET = 64;

// §3.2 section 6, §6.2: on desktop (≥1024px, motion allowed) the card row
// (`[data-hscroll-viewport]`) pins, centred below the navbar, and its track (`> ul`, laid out as a
// row by globals.css) moves left 1:1 with the scroll until the last card is in view. Only the row
// pins, so the heading scrolls away normally on short viewports. Only when the row overflows.
// Below 1024px or under reduced motion gsap.matchMedia reverts everything and the grid stacks.
export function HorizontalScroll({ children, className }: HorizontalScrollProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      const viewport = root?.querySelector<HTMLElement>('[data-hscroll-viewport]');
      const track = viewport?.querySelector<HTMLElement>(':scope > ul');
      if (!root || !viewport || !track) return;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        // CSS gives the row native horizontal scrolling as a no-JS fallback; GSAP takes over here
        // and lets the cards run out to the screen edge (the section clips them).
        viewport.style.overflow = 'visible';
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        if (distance() === 0) return () => viewport.style.removeProperty('overflow');

        // Centre the row in the space below the navbar; if it is taller than that space, pin it
        // just below the navbar instead.
        const fits = () => viewport.offsetHeight <= window.innerHeight - NAV_OFFSET;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: viewport,
            start: () => (fits() ? `center center+=${NAV_OFFSET / 2}` : `top top+=${NAV_OFFSET}`),
            end: () => `+=${distance()}`,
            pin: viewport,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // Keyboard: tabbing to a card that is off to the right scrolls the page to the point
        // where the track shows it (the scroll maps 1:1 to the track offset).
        const onFocusIn = (event: FocusEvent) => {
          const card = [...track.children].find((child) => child.contains(event.target as Node));
          const trigger = tween.scrollTrigger;
          if (!(card instanceof HTMLElement) || !trigger) return;
          const needed = card.offsetLeft + card.offsetWidth - viewport.clientWidth;
          const offset = gsap.utils.clamp(0, distance(), needed);
          window.scrollTo({ top: trigger.start + offset, behavior: 'instant' });
        };
        track.addEventListener('focusin', onFocusIn);

        return () => {
          track.removeEventListener('focusin', onFocusIn);
          viewport.style.removeProperty('overflow');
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
