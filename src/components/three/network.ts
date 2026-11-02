// §6.4: pure, seeded layout of the Agent Network (no three.js here, so it is unit-testable and the
// same seed always gives the same picture, which keeps the poster in step with the live scene).

export interface NetworkLayout {
  /** xyz per node. */
  positions: Float32Array;
  /** Radius per node. */
  sizes: Float32Array;
  /** 0 (far) → 1 (near), used to dim distant nodes and edges. */
  depth: Float32Array;
  /** Node index pairs, flattened: [a0, b0, a1, b1, …]. */
  edges: Uint16Array;
}

export interface NetworkOptions {
  count: number;
  seed?: number;
  /** Half extents of the volume the nodes fill. */
  bounds?: { x: number; y: number; z: number };
  /** Neighbours each node links to. */
  links?: number;
  /** Longest edge allowed. */
  maxEdgeLength?: number;
}

const DEFAULT_BOUNDS = { x: 7.5, y: 4.4, z: 4 };

/** mulberry32: small, fast, seedable PRNG (shared by the layout, drift noise and particles). */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createNetwork({
  count,
  seed = 7,
  bounds = DEFAULT_BOUNDS,
  links = 3,
  maxEdgeLength = 2,
}: NetworkOptions): NetworkLayout {
  const rand = createRandom(seed);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const depth = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Weighted to the right (a root pushes values toward 1) so the headline side stays calm.
    const x = -bounds.x + 2 * bounds.x * rand() ** 0.4;
    const y = (rand() * 2 - 1) * bounds.y;
    const z = (rand() * 2 - 1) * bounds.z;
    positions.set([x, y, z], i * 3);
    // Mostly tiny nodes, a few larger "hubs".
    sizes[i] = 0.012 + rand() ** 6 * 0.05;
    depth[i] = (z + bounds.z) / (2 * bounds.z);
  }

  const pairs = new Set<number>();
  const maxSquared = maxEdgeLength * maxEdgeLength;
  const candidates: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    candidates.length = 0;
    for (let j = 0; j < count; j++) {
      if (i === j) continue;
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      const distance = dx * dx + dy * dy + dz * dz;
      if (distance <= maxSquared) candidates.push([distance, j]);
    }
    candidates.sort((a, b) => a[0] - b[0]);
    for (const [, j] of candidates.slice(0, links)) {
      pairs.add(i < j ? i * count + j : j * count + i);
    }
  }

  const edges = new Uint16Array(pairs.size * 2);
  let k = 0;
  for (const pair of pairs) {
    edges[k++] = Math.floor(pair / count);
    edges[k++] = pair % count;
  }

  return { positions, sizes, depth, edges };
}
