// Quality ladder for the hero scene (§6.4). Step 0 is the tier's full quality; each later step is
// cheaper. AdaptiveQuality (adaptiveQuality.ts) moves along it; past the last step the canvas is
// removed (poster/backdrop only).

export type SceneTier = 'high' | 'mid';

export interface Quality {
  bloom: boolean;
  dpr: [min: number, max: number];
}

export const QUALITY_LADDER: Record<SceneTier, readonly Quality[]> = {
  high: [
    { bloom: true, dpr: [1, 1.75] },
    { bloom: false, dpr: [1, 1.75] },
    { bloom: false, dpr: [1, 1.25] },
    { bloom: false, dpr: [1, 1] },
  ],
  mid: [
    { bloom: false, dpr: [1, 1.5] },
    { bloom: false, dpr: [1, 1.25] },
    { bloom: false, dpr: [1, 1] },
  ],
};
