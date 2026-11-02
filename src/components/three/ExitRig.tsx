'use client';

import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';

import { CAMERA_Z, EXIT_DOLLY } from '@/components/three/camera';

interface ExitRigProps {
  /** Raw scroll progress through the hero's exit range (0 → 1), written by ScrollTrigger. */
  progressRef: RefObject<number>;
  /** Eased progress, written here each frame and read by the network for its fade. */
  easedRef: RefObject<number>;
}

// Follow rate (per second): smooths scroll ticks without feeling laggy.
const FOLLOW = 8;

// §6.4, A18: as the hero scrolls out, the camera dollies back. Mounted before AgentNetwork so its
// frame callback runs first and the network reads this frame's value.
export function ExitRig({ progressRef, easedRef }: ExitRigProps) {
  useFrame((state, delta) => {
    easedRef.current += (progressRef.current - easedRef.current) * (1 - Math.exp(-FOLLOW * delta));
    state.camera.position.z = CAMERA_Z + EXIT_DOLLY * easedRef.current;
  });
  return null;
}
