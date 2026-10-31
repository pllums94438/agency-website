'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { duration, ease, stagger } from '@/lib/motion-tokens';

interface SplitTextRevealProps {
  children: ReactNode;
  className?: string;
}

// If the SSR headline has already been on screen longer than this when hydration lands, replaying
// the intro would look like a glitch, so everything simply stays put.
const MAX_VISIBLE_BEFORE_INTRO_MS = 800;

function shownTooLong() {
  const paint = performance.getEntriesByName('first-contentful-paint')[0];
  return paint ? performance.now() - paint.startTime > MAX_VISIBLE_BEFORE_INTRO_MS : false;
}

// §3.2 section 1, §6.2, R8: hero intro timeline on load. Inside the wrapper, `[data-split]` (the
// LCP headline) is split into masked lines that rise into place: transform only, never opacity, so
// the headline is painted at first paint. `[data-intro]` items (not LCP) fade up after it; they are
// hidden only behind the `html.js` gate. Reduced motion: no split, everything static.
export function SplitTextReveal({ children, className }: SplitTextRevealProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const headline = root.querySelector<HTMLElement>('[data-split]');
      const intro = root.querySelectorAll<HTMLElement>('[data-intro]');
      // Inline `animation: none` cancels the CSS no-JS-fallback reveal (globals.css).
      gsap.set(intro, { animation: 'none' });

      const mm = gsap.matchMedia();
      // The callback only runs when a condition matches, so both states are listed.
      const conditions = {
        reduce: '(prefers-reduced-motion: reduce)',
        motion: '(prefers-reduced-motion: no-preference)',
      };
      mm.add(conditions, (context) => {
        if (context.conditions?.reduce || !headline || shownTooLong()) {
          gsap.set(intro, { opacity: 1 });
          return;
        }

        const height = headline.getBoundingClientRect().height;
        SplitText.create(headline, {
          type: 'lines',
          mask: 'lines',
          aria: 'auto',
          autoSplit: true,
          // The browser may break a line after a hyphen ("production-|ready"), but SplitText only
          // breaks between words. Make every space and every post-hyphen position a word boundary
          // (zero-width space) and keep the visible spaces as non-breaking ones inside the words,
          // so the split lines match the browser's lines.
          prepareText: (text) => text.replace(/ /g, '\u00a0\u200b').replace(/-/g, '-\u200b'),
          wordDelimiter: { delimiter: '\u200b', replaceWith: '' },
          onSplit: (split) => {
            // Safety net for CMS headlines: if the lines still differ from the original layout,
            // animating would shift the page (CLS), so restore the text and skip the headline.
            if (Math.abs(headline.getBoundingClientRect().height - height) > 1) {
              split.kill();
              split.revert();
              return;
            }
            return gsap.from(split.lines, {
              yPercent: 100,
              duration: duration.slow,
              ease: ease.gsapExpo,
              stagger,
              // Masks clip descenders at this tight line-height: unwrap once the lines are home,
              // and stop autoSplit so a later resize can't replay the intro.
              onComplete: () => {
                split.kill();
                split.revert();
              },
            });
          },
        });
        gsap.fromTo(
          intro,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: duration.base,
            ease: ease.gsap,
            stagger,
            delay: 0.15,
            clearProps: 'transform',
          },
        );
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
