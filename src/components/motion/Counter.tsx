'use client';

import { useRef } from 'react';

import { countDecimals, formatCount } from '@/lib/counter';
import { gsap, useGSAP } from '@/lib/gsap';
import { duration, ease } from '@/lib/motion-tokens';

interface CounterProps {
  value: number;
  /** Start delay in seconds, for staggering a row of counters. */
  delay?: number;
  className?: string;
}

// A count reads better a little longer than a single movement (slow token × 1.4 ≈ 1.3s).
const COUNT_DURATION = duration.slow * 1.4;
// Counts once its top passes this point of the viewport.
const START = 'top 85%';
const START_RATIO = 0.85;

// §3.2 section 7, C12: counts 0 → value once on enter (GSAP + ScrollTrigger, no scrub). The final
// value is in the SSR HTML; an invisible copy reserves its width (no CLS), screen readers get it
// via sr-only, and the animated digits are aria-hidden. A counter already on screen at hydration,
// or under reduced motion, keeps its final value.
export function Counter({ value, delay = 0, className }: CounterProps) {
  const scope = useRef<HTMLSpanElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const decimals = countDecimals(value);
  const final = formatCount(value, decimals);

  useGSAP(
    () => {
      const element = digits.current;
      if (!element) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (element.getBoundingClientRect().top < window.innerHeight * START_RATIO) return;

        const counter = { current: 0 };
        element.textContent = formatCount(0, decimals);
        gsap.to(counter, {
          current: value,
          duration: COUNT_DURATION,
          delay,
          ease: ease.gsap,
          scrollTrigger: { trigger: element, start: START, once: true },
          onUpdate: () => {
            element.textContent = formatCount(counter.current, decimals);
          },
        });
        return () => {
          element.textContent = final;
        };
      });
    },
    { scope, dependencies: [value] },
  );

  return (
    <span ref={scope} className={className}>
      <span className="inline-grid">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          {final}
        </span>
        <span ref={digits} aria-hidden="true" className="col-start-1 row-start-1">
          {final}
        </span>
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
