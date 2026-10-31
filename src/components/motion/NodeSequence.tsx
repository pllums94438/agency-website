'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { duration, ease } from '@/lib/motion-tokens';

interface NodeSequenceProps {
  children: ReactNode;
  className?: string;
}

// Delay between one node lighting up and the next.
const NODE_STAGGER = 0.12;
// Edges use pathLength=100: GSAP rounds px values to whole numbers, so a 0–1 range would snap.
const EDGE_LENGTH = 100;

// §3.2 section 5, §6.1: when the diagram enters view (once), the centre glows, then each edge
// draws out from the centre and its node lights up, in sequence (GSAP timeline). Targets inside
// the wrapper: `[data-center-glow]`, and per node, in order, `[data-edge-glow]` (a line with
// pathLength=100 and dasharray 100) and `[data-node-glow]`. They are decorative layers over the
// static diagram, hidden only behind the `html.js` gate; reduced motion shows them lit, with no
// animation.
export function NodeSequence({ children, className }: NodeSequenceProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const center = root.querySelectorAll('[data-center-glow]');
      const edges = gsap.utils.toArray<SVGElement>('[data-edge-glow]', root);
      const nodes = gsap.utils.toArray<SVGElement>('[data-node-glow]', root);

      const mm = gsap.matchMedia();
      // The callback only runs when a condition matches, so both states are listed.
      const conditions = {
        reduce: '(prefers-reduced-motion: reduce)',
        motion: '(prefers-reduced-motion: no-preference)',
      };
      mm.add(conditions, (context) => {
        if (context.conditions?.reduce) {
          gsap.set([center, edges, nodes], { opacity: 1, strokeDashoffset: 0 });
          return;
        }

        gsap.set(edges, { opacity: 1, strokeDashoffset: EDGE_LENGTH });
        const timeline = gsap.timeline({
          defaults: { ease: ease.gsap },
          scrollTrigger: { trigger: root, start: 'top 75%', once: true },
        });
        timeline.to(center, { opacity: 1, duration: duration.base });
        edges.forEach((edge, index) => {
          const at = duration.fast + index * NODE_STAGGER;
          timeline.to(edge, { strokeDashoffset: 0, duration: duration.fast }, at);
          timeline.to(nodes[index], { opacity: 1, duration: duration.base }, at + duration.fast);
        });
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
