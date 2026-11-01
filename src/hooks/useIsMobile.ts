'use client';

import { useSyncExternalStore } from 'react';

// §6.4: below this width the hero is always low tier (poster, no canvas).
const QUERY = '(max-width: 767.98px)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

// True below 768px. The server snapshot is `true` (mobile-first): nothing heavy is assumed
// before the client has measured.
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}
