import { describe, expect, it } from 'vitest';

import { AdaptiveQuality, type QualityDecision } from '@/components/three/adaptiveQuality';

/** Simulate `seconds` of frames at `fps` with `work` ms per frame; returns decisions with times. */
function run(
  quality: AdaptiveQuality,
  from: number,
  seconds: number,
  fps: number | ((t: number) => number),
  work = 1,
) {
  const decisions: { at: number; decision: QualityDecision }[] = [];
  let now = from;
  while (now < from + seconds * 1000) {
    const rate = typeof fps === 'function' ? fps(now) : fps;
    const delta = 1000 / rate;
    now += delta;
    const decision = quality.frame(now, delta, typeof work === 'number' ? work : 1);
    if (decision) decisions.push({ at: now, decision });
  }
  return { decisions, end: now };
}

describe('AdaptiveQuality (§6.4)', () => {
  it('never steps down on a steady 30 fps cap with low frame time', () => {
    const quality = new AdaptiveQuality(3, 0);
    expect(run(quality, 0, 30, 30, 1).decisions).toEqual([]);
    expect(quality.current).toBe(0);
  });

  it('treats 24 and 48 fps caps the same way', () => {
    for (const cap of [24, 48]) {
      const quality = new AdaptiveQuality(3, 0);
      expect(run(quality, 0, 20, cap, 1.2).decisions).toEqual([]);
    }
  });

  it('ignores a 1 s stutter', () => {
    const quality = new AdaptiveQuality(3, 0);
    // 60 fps, then 1 s of heavy, slow frames (e.g. DevTools opening), then 60 fps again.
    const stutter = (t: number) => (t > 8000 && t < 9000 ? 12 : 60);
    expect(run(quality, 0, 20, stutter, 1).decisions).toEqual([]);
    const heavy = new AdaptiveQuality(3, 0);
    let now = 0;
    const decisions: (QualityDecision | null)[] = [];
    for (; now < 8000; now += 1000 / 60) decisions.push(heavy.frame(now, 1000 / 60, 1));
    for (; now < 9000; now += 1000 / 12) decisions.push(heavy.frame(now, 1000 / 12, 9));
    for (; now < 20000; now += 1000 / 60) decisions.push(heavy.frame(now, 1000 / 60, 1));
    expect(decisions.filter(Boolean)).toEqual([]);
  });

  it('steps down after ~4.5 s of sustained slow frames (heavy work)', () => {
    const quality = new AdaptiveQuality(3, 0);
    const { decisions } = run(quality, 0, 9, 30, 6);
    expect(decisions.map((d) => d.decision)).toEqual(['down']);
    // settle (3 s) + sustained window (4.5 s)
    expect(decisions[0].at).toBeGreaterThan(7000);
    expect(decisions[0].at).toBeLessThan(8500);
    expect(quality.current).toBe(1);
  });

  it('steps down on sustained jank even when work looks small', () => {
    const quality = new AdaptiveQuality(3, 0);
    let now = 0;
    const out: (QualityDecision | null)[] = [];
    for (let i = 0; now < 10000; i++) {
      const delta = i % 2 ? 16 : 50; // ~30 fps, very irregular
      now += delta;
      out.push(quality.frame(now, delta, 1));
    }
    expect(out.filter(Boolean)).toEqual(['down']);
  });

  it('recovers one step after 10 s of clearly good frames', () => {
    const quality = new AdaptiveQuality(3, 0);
    const slow = run(quality, 0, 9, 30, 6);
    expect(quality.current).toBe(1);
    const good = run(quality, slow.end, 15, 60, 1);
    expect(good.decisions.map((d) => d.decision)).toEqual(['up']);
    expect(quality.current).toBe(0);
  });

  it('does not flip-flop: a level that fails right after recovering is locked', () => {
    const quality = new AdaptiveQuality(3, 0);
    let t = run(quality, 0, 9, 30, 6).end; // 0 → 1
    t = run(quality, t, 15, 60, 1).end; // 1 → 0 (recover)
    const fail = run(quality, t, 9, 30, 6); // fails again quickly: 0 → 1, level 0 locked
    expect(fail.decisions.map((d) => d.decision)).toEqual(['down']);
    const later = run(quality, fail.end, 60, 60, 1);
    expect(later.decisions).toEqual([]);
    expect(quality.current).toBe(1);
  });

  it('removes the canvas only below ~20 fps for several seconds, at the last step', () => {
    const quality = new AdaptiveQuality(1, 0);
    let t = run(quality, 0, 9, 30, 6).end; // 0 → 1 (last step)
    // Slow but above 20 fps: stays.
    const slow = run(quality, t, 20, 25, 6);
    expect(slow.decisions).toEqual([]);
    t = slow.end;
    const critical = run(quality, t, 12, 12, 10);
    expect(critical.decisions.map((d) => d.decision)).toEqual(['off']);
  });

  it('still samples a device that collapses to a few fps (removes the canvas)', () => {
    const quality = new AdaptiveQuality(0, 0);
    expect(run(quality, 0, 15, 4, 40).decisions.map((d) => d.decision)).toEqual(['off']);
  });

  it('pauses sampling on demand (resize, tab switch, navigation)', () => {
    const quality = new AdaptiveQuality(3, 0);
    let now = 4000;
    // Slow frames that keep getting interrupted by pauses never add up to a decision.
    for (let burst = 0; burst < 6; burst++) {
      quality.pause(now);
      const r = run(quality, now, 6, 30, 6);
      expect(r.decisions).toEqual([]);
      now = r.end;
    }
  });
});
