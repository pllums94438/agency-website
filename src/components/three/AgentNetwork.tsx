'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  type InstancedMesh,
  Object3D,
} from 'three';

import type { SceneColors } from '@/components/three/colors';
import { createGlowTexture } from '@/components/three/glowTexture';
import { createNetwork } from '@/components/three/network';

interface AgentNetworkProps {
  count: number;
  colors: SceneColors;
}

// Restrained look: far nodes and edges fade toward the background (additive blending, so a darker
// colour reads as more transparent); halos are faint.
const NEAR = 0.85;
const FAR = 0.08;
const HALO_SCALE = 8;
const HALO_STRENGTH = 0.18;
const EDGE_OPACITY = 0.4;

// Eased so only the nearest layer is bright and most of the network recedes.
const shade = (depth: number) => FAR + (NEAR - FAR) * depth ** 2;

// §6.4: nodes are one InstancedMesh (plus one for soft halos), edges one LineSegments geometry. No
// per-node React components. Static in this step; motion is added in useFrame later.
export function AgentNetwork({ count, colors }: AgentNetworkProps) {
  const layout = useMemo(() => createNetwork({ count }), [count]);
  const glow = useMemo(() => createGlowTexture(), []);
  const nodes = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);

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
      glow.dispose();
    },
    [edgeGeometry, glow],
  );

  return (
    <group>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial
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
          map={glow}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      <instancedMesh ref={nodes} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
