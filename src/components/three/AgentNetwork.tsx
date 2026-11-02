'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  type InstancedMesh,
  Object3D,
  type LineBasicMaterial,
  type MeshBasicMaterial,
  type PointsMaterial,
  Vector3,
} from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';

import type { SceneColors } from '@/components/three/colors';
import { createGlowTexture } from '@/components/three/glowTexture';
import { createNetwork, createRandom } from '@/components/three/network';

/** Mutable per-frame state, kept in a ref (React state would re-render every frame). */
interface Simulation {
  /** Live node positions (base layout + drift), read by edges and particles. */
  current: Float32Array;
  /** Edge each particle rides, and its progress along it (0 → 1). */
  edge: Uint16Array;
  t: Float32Array;
  rand: () => number;
  /** Cursor on the z = 0 plane (eased), how engaged the effect is (0 → 1, eased), and each node's
   * closeness to the cursor (0 → 1), which brightens its edges. */
  cursor: { x: number; y: number; engaged: number };
  proximity: Float32Array;
  /** Edge colours were brightened last frame and still need restoring. */
  lit: boolean;
  /** Network opacity applied last frame (1 → 0 as the hero scrolls out). */
  visible: number;
  ray: Vector3;
}

/** Latest mouse position over the hero, in normalised device coordinates. */
interface Pointer {
  x: number;
  y: number;
  active: boolean;
}

interface AgentNetworkProps {
  count: number;
  particles: number;
  colors: SceneColors;
  /** Eased scroll progress through the hero's exit range (0 → 1), from ExitRig. */
  exit: RefObject<number>;
}

// Restrained look: far nodes and edges fade toward the background (additive blending, so a darker
// colour reads as more transparent); halos are faint.
const NEAR = 0.85;
const FAR = 0.08;
const HALO_SCALE = 8;
const HALO_STRENGTH = 0.18;
const EDGE_OPACITY = 0.4;
// The network is fully faded at this point of the exit range, a little before the hero leaves.
const FADE_END = 0.8;

// Calm motion: a small drift on a slow clock, and particles at walking pace.
const DRIFT = 0.14;
const DRIFT_SPEED = 0.045;
const DRIFT_SCALE = 0.35;
const PARTICLE_SPEED = 0.32;
const PARTICLE_SIZE = 0.16;
const PARTICLE_STRENGTH = 0.9;
// Cursor: nodes within RADIUS lean up to PULL of the way toward it (strongest up close), and
// their edges brighten by up to EDGE_BOOST. Easing rates are per second.
const RADIUS = 2.4;
const PULL = 0.3;
const EDGE_BOOST = 2.4;
const CURSOR_EASE = 6;
const ENGAGE_EASE = 3;
// Longest step a single frame may take (s): no jumps after a background tab.
const MAX_DELTA = 1 / 20;

const shade = (depth: number) => FAR + (NEAR - FAR) * depth ** 2;

const ease = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);
const smoothstep = (edge: number, x: number) => {
  const t = Math.min(Math.max(x / edge, 0), 1);
  return t * t * (3 - 2 * t);
};

// §6.4: nodes are one InstancedMesh (plus one for soft halos), edges one LineSegments geometry,
// particles one Points cloud. No per-node React components; all motion is buffer writes in
// useFrame.
export function AgentNetwork({ count, particles, colors, exit }: AgentNetworkProps) {
  const layout = useMemo(() => createNetwork({ count }), [count]);
  const glow = useMemo(() => createGlowTexture(), []);
  const noise = useMemo(() => new SimplexNoise({ random: createRandom(11) }), []);
  const nodes = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);
  const simulation = useRef<Simulation | null>(null);
  const edgeMaterial = useRef<LineBasicMaterial>(null);
  const haloMaterial = useRef<MeshBasicMaterial>(null);
  const coreMaterial = useRef<MeshBasicMaterial>(null);
  const particleMaterial = useRef<PointsMaterial>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0, active: false });
  const canvas = useThree((state) => state.gl.domElement);

  const edgeGeometry = useMemo(() => {
    const { positions, depth, edges } = layout;
    const base = new Color(colors.edge);
    const color = new Color();
    const vertices = new Float32Array(edges.length * 3);
    const tints = new Float32Array(edges.length * 3);
    for (let i = 0; i < edges.length; i++) {
      const node = edges[i];
      vertices.set(positions.subarray(node * 3, node * 3 + 3), i * 3);
      color.copy(base).multiplyScalar(shade(depth[node]));
      tints.set([color.r, color.g, color.b], i * 3);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(tints, 3));
    return geometry;
  }, [layout, colors.edge]);

  // Resting edge colours; brightening near the cursor scales these.
  const edgeTints = useMemo(
    () => Float32Array.from(edgeGeometry.getAttribute('color').array),
    [edgeGeometry],
  );

  // §6.4: the cursor is read from the hero section, not the canvas (which takes no pointer
  // events, so it never blocks the CTAs). Mouse only.
  useEffect(() => {
    const hero = canvas.closest('section');
    if (!hero) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.current.active = true;
    };
    const onLeave = () => {
      pointer.current.active = false;
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, [canvas]);

  const particleGeometry = useMemo(() => {
    const geometry = new BufferGeometry();
    const zeros = () => new Float32BufferAttribute(new Float32Array(particles * 3), 3);
    geometry.setAttribute('position', zeros());
    geometry.setAttribute('color', zeros());
    return geometry;
  }, [particles]);

  // Each particle rides one edge from `t` 0 → 1, then hops to another edge.
  useLayoutEffect(() => {
    const rand = createRandom(23);
    const edgeCount = layout.edges.length / 2;
    const edge = new Uint16Array(particles);
    const t = new Float32Array(particles);
    for (let i = 0; i < particles; i++) {
      edge[i] = Math.floor(rand() * edgeCount);
      t[i] = rand();
    }
    simulation.current = {
      current: Float32Array.from(layout.positions),
      edge,
      t,
      rand,
      cursor: { x: 0, y: 0, engaged: 0 },
      proximity: new Float32Array(layout.positions.length / 3),
      lit: false,
      visible: 1,
      ray: new Vector3(),
    };
  }, [layout, particles]);

  useLayoutEffect(() => {
    const core = nodes.current;
    const halo = halos.current;
    if (!core || !halo) return;
    const { positions, sizes, depth } = layout;
    const dummy = new Object3D();
    const base = new Color(colors.node);
    const color = new Color();
    for (let i = 0; i < count; i++) {
      dummy.position.fromArray(positions, i * 3);
      dummy.scale.setScalar(sizes[i]);
      dummy.updateMatrix();
      core.setMatrixAt(i, dummy.matrix);
      color.copy(base).multiplyScalar(shade(depth[i]));
      core.setColorAt(i, color);

      dummy.scale.setScalar(sizes[i] * HALO_SCALE);
      dummy.updateMatrix();
      halo.setMatrixAt(i, dummy.matrix);
      color.multiplyScalar(HALO_STRENGTH);
      halo.setColorAt(i, color);
    }
    for (const mesh of [core, halo]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [layout, count, colors.node]);

  useLayoutEffect(
    () => () => {
      edgeGeometry.dispose();
      particleGeometry.dispose();
      glow.dispose();
    },
    [edgeGeometry, particleGeometry, glow],
  );

  const particleColor = useMemo(() => new Color(colors.particle), [colors.particle]);

  useFrame((state, frameDelta) => {
    const core = nodes.current;
    const halo = halos.current;
    const sim = simulation.current;
    if (!core || !halo || !sim) return;
    if (process.env.NODE_ENV === 'development') {
      // Dev-only probes for the Phase 5 checks: rendered frames and node count.
      const probe = window as Window & { __heroFrames?: number; __heroNodes?: number };
      probe.__heroFrames = (probe.__heroFrames ?? 0) + 1;
      probe.__heroNodes = count;
    }

    // Scroll-out fade (§6.4): every material follows one visibility value. Once fully faded the
    // network does no further work until it comes back into view.
    const visible = 1 - smoothstep(FADE_END, exit.current);
    if (Math.abs(visible - sim.visible) > 0.001) {
      sim.visible = visible;
      if (edgeMaterial.current) edgeMaterial.current.opacity = EDGE_OPACITY * visible;
      for (const material of [
        haloMaterial.current,
        coreMaterial.current,
        particleMaterial.current,
      ]) {
        if (material) material.opacity = visible;
      }
    }
    if (visible <= 0.001) return;
    const { current } = sim;
    const started = process.env.NODE_ENV === 'development' ? performance.now() : 0;
    const delta = Math.min(frameDelta, MAX_DELTA);
    const time = state.clock.elapsedTime * DRIFT_SPEED;
    const { positions, edges } = layout;

    // 0. Cursor: project the pointer onto the z = 0 plane and ease toward it; ease the effect in
    // and out so it never snaps.
    const { cursor, proximity, ray } = sim;
    const target = pointer.current;
    cursor.engaged += ((target.active ? 1 : 0) - cursor.engaged) * ease(ENGAGE_EASE, delta);
    if (target.active) {
      const { camera } = state;
      ray.set(target.x, target.y, 0.5).unproject(camera).sub(camera.position).normalize();
      const along = -camera.position.z / ray.z;
      const x = camera.position.x + ray.x * along;
      const y = camera.position.y + ray.y * along;
      // Starting fresh: jump to the pointer instead of sliding in from the last position.
      const follow = cursor.engaged < 0.02 ? 1 : ease(CURSOR_EASE, delta);
      cursor.x += (x - cursor.x) * follow;
      cursor.y += (y - cursor.y) * follow;
    }
    const engaged = cursor.engaged > 0.001 ? cursor.engaged : 0;

    // 1. Drift: each node wanders around its home on a slow noise field, then leans toward the
    // cursor if it is close. Only the translation part of each instance matrix changes
    // (elements 12–14).
    const coreMatrices = core.instanceMatrix.array;
    const haloMatrices = halo.instanceMatrix.array;
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      let nx = x + DRIFT * noise.noise3d(x * DRIFT_SCALE, y * DRIFT_SCALE, time);
      let ny = y + DRIFT * noise.noise3d(y * DRIFT_SCALE + 31, z * DRIFT_SCALE, time);
      const nz = z + DRIFT * noise.noise3d(z * DRIFT_SCALE + 67, x * DRIFT_SCALE, time);
      let closeness = 0;
      if (engaged) {
        const dx = cursor.x - nx;
        const dy = cursor.y - ny;
        const distance = Math.hypot(dx, dy);
        if (distance < RADIUS) {
          closeness = (1 - distance / RADIUS) ** 2 * engaged;
          nx += dx * closeness * PULL;
          ny += dy * closeness * PULL;
        }
      }
      proximity[i] = closeness;
      current[i * 3] = nx;
      current[i * 3 + 1] = ny;
      current[i * 3 + 2] = nz;
      coreMatrices[i * 16 + 12] = haloMatrices[i * 16 + 12] = nx;
      coreMatrices[i * 16 + 13] = haloMatrices[i * 16 + 13] = ny;
      coreMatrices[i * 16 + 14] = haloMatrices[i * 16 + 14] = nz;
    }
    core.instanceMatrix.needsUpdate = true;
    halo.instanceMatrix.needsUpdate = true;

    // 2. Edges follow their nodes.
    const edgeAttribute = edgeGeometry.getAttribute('position');
    const edgeVertices = edgeAttribute.array as Float32Array;
    for (let i = 0; i < edges.length; i++) {
      const node = edges[i] * 3;
      edgeVertices[i * 3] = current[node];
      edgeVertices[i * 3 + 1] = current[node + 1];
      edgeVertices[i * 3 + 2] = current[node + 2];
    }
    edgeAttribute.needsUpdate = true;

    // Edges near the cursor brighten (per-vertex colour); restored once the effect fades out.
    if (engaged || sim.lit) {
      const tintAttribute = edgeGeometry.getAttribute('color');
      const tints = tintAttribute.array as Float32Array;
      for (let i = 0; i < edges.length; i++) {
        const boost = 1 + EDGE_BOOST * proximity[edges[i]];
        tints[i * 3] = edgeTints[i * 3] * boost;
        tints[i * 3 + 1] = edgeTints[i * 3 + 1] * boost;
        tints[i * 3 + 2] = edgeTints[i * 3 + 2] * boost;
      }
      tintAttribute.needsUpdate = true;
      sim.lit = engaged > 0;
    }

    // 3. Particles glide along their edge at a constant world speed and fade at both ends.
    const particlePositions = particleGeometry.getAttribute('position');
    const particleTints = particleGeometry.getAttribute('color');
    const edgeCount = edges.length / 2;
    const pArray = particlePositions.array as Float32Array;
    const cArray = particleTints.array as Float32Array;
    for (let i = 0; i < particles; i++) {
      const a = edges[sim.edge[i] * 2] * 3;
      const b = edges[sim.edge[i] * 2 + 1] * 3;
      const dx = current[b] - current[a];
      const dy = current[b + 1] - current[a + 1];
      const dz = current[b + 2] - current[a + 2];
      const length = Math.hypot(dx, dy, dz) || 1;
      sim.t[i] += (PARTICLE_SPEED * delta) / length;
      if (sim.t[i] >= 1) {
        sim.t[i] = 0;
        sim.edge[i] = Math.floor(sim.rand() * edgeCount);
      }
      const t = sim.t[i];
      pArray[i * 3] = current[a] + dx * t;
      pArray[i * 3 + 1] = current[a + 1] + dy * t;
      pArray[i * 3 + 2] = current[a + 2] + dz * t;
      const fade = Math.sin(Math.PI * t) * PARTICLE_STRENGTH;
      cArray[i * 3] = particleColor.r * fade;
      cArray[i * 3 + 1] = particleColor.g * fade;
      cArray[i * 3 + 2] = particleColor.b * fade;
    }
    particlePositions.needsUpdate = true;
    particleTints.needsUpdate = true;

    if (process.env.NODE_ENV === 'development') {
      // Dev-only probe: smoothed CPU cost of this update, read by the Phase 5 checks.
      const cost = performance.now() - started;
      const probe = window as Window & { __heroFrameMs?: number };
      probe.__heroFrameMs = probe.__heroFrameMs ? probe.__heroFrameMs * 0.95 + cost * 0.05 : cost;
    }
  });

  return (
    <group>
      <lineSegments geometry={edgeGeometry} frustumCulled={false}>
        <lineBasicMaterial
          ref={edgeMaterial}
          vertexColors
          transparent
          opacity={EDGE_OPACITY}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>
      {/* Camera-facing halos: the camera never rotates, so plain planes act as billboards. */}
      <instancedMesh ref={halos} args={[undefined, undefined, count]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={haloMaterial}
          map={glow}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      <instancedMesh ref={nodes} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial ref={coreMaterial} transparent toneMapped={false} />
      </instancedMesh>
      <points geometry={particleGeometry} frustumCulled={false}>
        <pointsMaterial
          ref={particleMaterial}
          map={glow}
          size={PARTICLE_SIZE}
          sizeAttenuation
          vertexColors
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
