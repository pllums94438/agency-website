import type { Variants } from 'motion/react';

import { duration, ease } from '@/lib/motion-tokens';

// Shared by Reveal and StaggerItem. Keyframe arrays give the start state, so there is no
// `initial`: SSR HTML stays visible and the only hiding is the `html.js [data-reveal]` CSS gate
// (§6.5, C5).
export const FADE_UP: Variants = {
  visible: {
    opacity: [0, 1],
    y: [16, 0],
    transition: { duration: duration.base, ease: [...ease.motion] },
  },
};

// Reduced motion: an instant opacity change (§6.5).
export const INSTANT: Variants = { visible: { opacity: 1, transition: { duration: 0 } } };

// Hydrated: cancel the CSS no-JS fallback reveal so Motion owns the entrance (globals.css).
export function cancelFallback(element: HTMLElement | null) {
  if (element) element.style.animation = 'none';
}
