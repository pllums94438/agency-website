import { describe, expect, it } from 'vitest';

import { createNetwork } from '@/components/three/network';

describe('createNetwork (§6.4)', () => {
  const layout = createNetwork({ count: 250 });

  it('is deterministic for a seed', () => {
    const again = createNetwork({ count: 250 });
    expect(again.positions).toEqual(layout.positions);
    expect(again.edges).toEqual(layout.edges);
    expect(createNetwork({ count: 250, seed: 8 }).positions).not.toEqual(layout.positions);
  });

  it('has one entry per node', () => {
    expect(layout.positions).toHaveLength(250 * 3);
    expect(layout.sizes).toHaveLength(250);
    expect(layout.depth.every((d) => d >= 0 && d <= 1)).toBe(true);
  });

  it('builds unique edges with no self-loops, within the length limit', () => {
    const seen = new Set<string>();
    for (let i = 0; i < layout.edges.length; i += 2) {
      const [a, b] = [layout.edges[i], layout.edges[i + 1]];
      expect(a).not.toBe(b);
      const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      const d = Math.hypot(
        layout.positions[a * 3] - layout.positions[b * 3],
        layout.positions[a * 3 + 1] - layout.positions[b * 3 + 1],
        layout.positions[a * 3 + 2] - layout.positions[b * 3 + 2],
      );
      expect(d).toBeLessThanOrEqual(2 + 1e-6);
    }
    expect(seen.size).toBeGreaterThan(250);
  });

  it('weights nodes to the right of the frame', () => {
    let right = 0;
    for (let i = 0; i < 250; i++) if (layout.positions[i * 3] > 0) right++;
    expect(right / 250).toBeGreaterThan(0.6);
  });
});
