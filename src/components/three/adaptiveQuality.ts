// Adaptive quality for the hero scene (§6.4). Pure logic, no browser APIs, so it is unit-tested.
//
// It looks at 500 ms buckets of frames and classifies each one:
// - critical: under 20 fps.
// - slow: under 50 fps AND genuinely struggling: high per-frame main-thread work (when the GPU
//   falls behind, the driver stalls the CPU too) or irregular frame intervals (jank).
// - good: low work and regular intervals, whatever the frame rate.
// - neutral: anything else.
// A steady low frame rate with little work (a 30 fps power-saver cap, 24/48 fps caps) is therefore
// "good", never "slow": capped devices are not stepped down.
//
// Decisions need a sustained run of buckets, and sampling pauses after mount (shader compile),
// resize, tab switches, coming back on screen and every quality change, so one-off hiccups
// never count. Quality can recover, with hysteresis: a level that fails soon after recovering is
// locked out for the rest of the canvas's life.

export type QualityDecision = 'down' | 'up' | 'off';
type BucketKind = 'critical' | 'slow' | 'good' | 'neutral';

export interface AdaptiveOptions {
  bucketMs: number;
  /** Under this fps a bucket can be slow (if also struggling). */
  slowFps: number;
  /** Under this fps a bucket is critical (only this can remove the canvas). */
  criticalFps: number;
  /** Average per-frame work (ms) above which a frame is struggling. */
  slowWorkMs: number;
  /** Average per-frame work (ms) below which a bucket can be good. */
  goodWorkMs: number;
  /** Frame-interval coefficient of variation: above → jank; below → regular. */
  jankCv: number;
  steadyCv: number;
  /** Step down after this long of (almost) only slow buckets. */
  downAfterMs: number;
  /** Remove the canvas (from the last step) after this long of (almost) only critical buckets. */
  offAfterMs: number;
  /** Step up after this long of only good buckets. */
  upAfterMs: number;
  /** A step down this soon after a step up locks the recovered level. */
  flipWindowMs: number;
  settleMs: number;
  /** Frame gaps longer than this (tab hidden, frameloop paused) restart sampling. */
  maxGapMs: number;
}

export const DEFAULT_ADAPTIVE_OPTIONS: AdaptiveOptions = {
  bucketMs: 500,
  slowFps: 50,
  criticalFps: 20,
  slowWorkMs: 3.5,
  goodWorkMs: 2.5,
  jankCv: 0.3,
  steadyCv: 0.2,
  downAfterMs: 4500,
  offAfterMs: 6000,
  upAfterMs: 10_000,
  flipWindowMs: 15_000,
  settleMs: 3000,
  // Tab switches and the off-screen pause are also caught by explicit pauses; this only catches
  // anything else that stops frames. It must stay well above a very slow frame (4 fps = 250 ms),
  // or a collapsing device would never be sampled.
  maxGapMs: 1000,
};

interface Bucket {
  start: number;
  deltas: number[];
  work: number;
}

export class AdaptiveQuality {
  private readonly options: AdaptiveOptions;
  private step: number;
  private history: BucketKind[] = [];
  private bucket: Bucket | null = null;
  private pausedUntil = 0;
  private lastUpAt = Number.NEGATIVE_INFINITY;
  private readonly locked = new Set<number>();
  private removed = false;

  /** `lastStep` is the cheapest quality step; past it the canvas is removed. */
  constructor(
    private readonly lastStep: number,
    now: number,
    options: Partial<AdaptiveOptions> = {},
  ) {
    this.options = { ...DEFAULT_ADAPTIVE_OPTIONS, ...options };
    this.step = 0;
    this.pause(now);
  }

  get current() {
    return this.step;
  }

  /** Ignore frames for a while (mount, resize, tab switch, back on screen, quality change). */
  pause(now: number, ms = this.options.settleMs) {
    this.pausedUntil = Math.max(this.pausedUntil, now + ms);
    this.bucket = null;
    this.history = [];
  }

  /** Feed one frame: `delta` since the previous frame, `work` = main-thread time spent on it. */
  frame(now: number, delta: number, work: number): QualityDecision | null {
    const o = this.options;
    if (this.removed) return null;
    if (delta > o.maxGapMs) {
      this.pause(now);
      return null;
    }
    if (now < this.pausedUntil) return null;

    if (!this.bucket) this.bucket = { start: now, deltas: [], work: 0 };
    this.bucket.deltas.push(delta);
    this.bucket.work += work;
    if (now - this.bucket.start < o.bucketMs) return null;

    this.history.push(this.classify(this.bucket, now));
    this.bucket = null;
    const keep = Math.ceil(Math.max(o.downAfterMs, o.offAfterMs, o.upAfterMs) / o.bucketMs);
    if (this.history.length > keep) this.history.shift();
    return this.decide(now);
  }

  private classify(bucket: Bucket, now: number): BucketKind {
    const o = this.options;
    const count = bucket.deltas.length;
    const fps = (count * 1000) / Math.max(now - bucket.start, 1);
    const mean = bucket.deltas.reduce((sum, d) => sum + d, 0) / count;
    const variance = bucket.deltas.reduce((sum, d) => sum + (d - mean) ** 2, 0) / count;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
    const work = bucket.work / count;
    if (fps < o.criticalFps) return 'critical';
    if (fps < o.slowFps && (work > o.slowWorkMs || cv > o.jankCv)) return 'slow';
    if (work < o.goodWorkMs && cv < o.steadyCv) return 'good';
    return 'neutral';
  }

  /** True when at least `share` of the last `ms` worth of buckets match. */
  private sustained(kinds: BucketKind[], ms: number, share: number) {
    const needed = Math.ceil(ms / this.options.bucketMs);
    if (this.history.length < needed) return false;
    const recent = this.history.slice(-needed);
    return recent.filter((kind) => kinds.includes(kind)).length >= needed * share;
  }

  private decide(now: number): QualityDecision | null {
    const o = this.options;
    if (this.step === this.lastStep) {
      if (this.sustained(['critical'], o.offAfterMs, 0.9)) {
        this.removed = true;
        return 'off';
      }
    } else if (this.sustained(['slow', 'critical'], o.downAfterMs, 0.85)) {
      // Failing again soon after a recovery: never return to the level that just failed.
      if (now - this.lastUpAt < o.flipWindowMs) this.locked.add(this.step);
      this.step += 1;
      this.pause(now);
      return 'down';
    }
    if (
      this.step > 0 &&
      !this.locked.has(this.step - 1) &&
      this.sustained(['good'], o.upAfterMs, 1)
    ) {
      this.step -= 1;
      this.lastUpAt = now;
      this.pause(now);
      return 'up';
    }
    return null;
  }
}
