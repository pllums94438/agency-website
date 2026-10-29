import type { ReactNode } from 'react';

interface SmoothScrollProviderProps {
  children: ReactNode;
}

// Passthrough until Phase 4 turns on Lenis (§6.3, C2). Server Component: no client JS yet.
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  return children;
}
