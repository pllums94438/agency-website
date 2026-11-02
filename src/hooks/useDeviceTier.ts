'use client';

import { useSyncExternalStore } from 'react';

import { useIsMobile } from '@/hooks/useIsMobile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export type DeviceTier = 'low' | 'mid' | 'high';

export interface DeviceCapabilities {
  reducedMotion: boolean;
  mobile: boolean;
  /** `navigator.deviceMemory` in GB; undefined where the browser doesn't report it. */
  memory: number | undefined;
  cores: number;
  webgl2: boolean;
}

/** §6.4, A17: low → poster only (no WebGL context); mid and high pick the scene's detail. */
export function resolveDeviceTier({
  reducedMotion,
  mobile,
  memory,
  cores,
  webgl2,
}: DeviceCapabilities): DeviceTier {
  if (reducedMotion || mobile || !webgl2 || (memory !== undefined && memory <= 4)) return 'low';
  // Firefox and Safari don't expose deviceMemory, so unknown memory doesn't hold a fast CPU back.
  if (cores >= 8 && (memory === undefined || memory >= 8)) return 'high';
  return 'mid';
}

// Device capabilities don't change during a visit, so these stores never notify.
const never = () => () => {};
const readMemory = () => (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? -1;
const readCores = () => navigator.hardwareConcurrency || 0;
// A capability check only: it never calls getContext, so it creates no WebGL context.
const readWebgl2 = () => typeof WebGL2RenderingContext !== 'undefined';

const TIERS: readonly string[] = ['low', 'mid', 'high'];
// Development only: `/?tier=mid` (or high, low) forces a tier to judge each look. In production
// this folds to `() => null`, so the URL is never read.
const readForcedTier =
  process.env.NODE_ENV === 'development'
    ? () => {
        const value = new URLSearchParams(window.location.search).get('tier');
        return value && TIERS.includes(value) ? value : null;
      }
    : () => null;

// low | mid | high for the 3D hero. The server snapshot is "low": nothing heavy is assumed before
// the client has measured. Reduced motion and viewport width are live, so the tier follows them.
export function useDeviceTier(): DeviceTier {
  const reducedMotion = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const memory = useSyncExternalStore(never, readMemory, () => -1);
  const cores = useSyncExternalStore(never, readCores, () => 0);
  const webgl2 = useSyncExternalStore(never, readWebgl2, () => false);
  const forced = useSyncExternalStore(never, readForcedTier, () => null);
  if (forced) return forced as DeviceTier;
  return resolveDeviceTier({
    reducedMotion,
    mobile,
    memory: memory === -1 ? undefined : memory,
    cores,
    webgl2,
  });
}
