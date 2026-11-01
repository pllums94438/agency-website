'use client';

import { m } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { duration, ease } from '@/lib/motion-tokens';

interface FrontendTemplateProps {
  children: ReactNode;
}

// Set after the first page has mounted; later templates are client navigations.
let hasNavigated = false;

// §10 Phase 4, A19: enter-only page transition (Motion). Next remounts the template on every
// navigation; each new page fades in. Opacity only: a transform here would break sticky elements
// and the GSAP pins below it. The first page load has no `initial`, so the SSR HTML is visible
// and LCP is untouched (§6.5). Reduced motion: no fade. No exit animation.
export default function FrontendTemplate({ children }: FrontendTemplateProps) {
  const reduced = usePrefersReducedMotion();
  const [isNavigation] = useState(() => hasNavigated);

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <m.div
      initial={isNavigation && !reduced ? { opacity: 0 } : undefined}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.base, ease: [...ease.motion] }}
    >
      {children}
    </m.div>
  );
}
