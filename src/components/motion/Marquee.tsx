'use client';

import { PauseIcon, PlayIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface MarqueeProps {
  /** `<li>` items. They are rendered twice; the copy is hidden from assistive tech. */
  children: ReactNode;
  /** Accessible names for the pause/play toggle. */
  labels: { pause: string; play: string };
  className?: string;
}

// The trailing padding equals the gap, so both copies are the same width and -50% loops seamlessly.
const LIST = cn(
  'flex shrink-0 items-center gap-x-10 pr-10 md:gap-x-14 md:pr-14',
  'motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-y-4 motion-reduce:pr-0',
);

// §3.2 section 2, §6.1: CSS infinite marquee. Pauses on hover, while focus is inside, and via the
// toggle (WCAG 2.2.2; state is not stored). The toggle only shows behind the `html.js` gate, so it
// is hidden without JS (it couldn't work) and under reduced motion (nothing moves: no animation,
// copy hidden, a static wrapped row).
export function Marquee({ children, labels, className }: MarqueeProps) {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? PlayIcon : PauseIcon;

  return (
    <div className={cn('flex min-w-0 items-center gap-4', className)}>
      <div
        data-paused={paused}
        className="group min-w-0 flex-1 overflow-hidden mask-fade-x motion-reduce:mask-none"
      >
        <div className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] group-data-[paused=true]:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none">
          <ul className={LIST}>{children}</ul>
          <ul aria-hidden="true" inert className={cn(LIST, 'motion-reduce:hidden')}>
            {children}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? labels.play : labels.pause}
        className="hidden size-8 shrink-0 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-fg-muted hover:text-fg [.js_&]:inline-flex"
      >
        <Icon className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
