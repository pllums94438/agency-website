'use client';

import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { UnsignedByteType } from 'three';

// Calm glow: only the brighter (near) nodes and particles pass the threshold; dim edges and far
// nodes don't. Mipmap blur gives a wide, soft falloff at low intensity.
const INTENSITY = 0.6;
const THRESHOLD = 0.32;
const SMOOTHING = 0.25;
const RADIUS = 0.6;
// Cost control (measured: the default composer cost ~35 fps on a "high" laptop): no MSAA on the
// composer target, an 8-bit target (colours never exceed 1, so no HDR is needed), and the bloom
// itself at half resolution with fewer mip levels.
const BLOOM_SCALE = 0.5;
const BLOOM_LEVELS = 4;

// §6.4: post-processing (bloom) on the high tier only, and only while the adaptive quality
// monitor (SceneCanvas) keeps it on. Rendered by HeroScene.
export function SoftBloom() {
  return (
    <EffectComposer multisampling={0} frameBufferType={UnsignedByteType}>
      <Bloom
        mipmapBlur
        intensity={INTENSITY}
        luminanceThreshold={THRESHOLD}
        luminanceSmoothing={SMOOTHING}
        radius={RADIUS}
        levels={BLOOM_LEVELS}
        resolutionScale={BLOOM_SCALE}
      />
    </EffectComposer>
  );
}
