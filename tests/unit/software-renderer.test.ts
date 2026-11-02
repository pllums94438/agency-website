import { describe, expect, it } from 'vitest';

import { isSoftwareRenderer } from '@/components/three/softwareRenderer';

describe('software WebGL renderer check (§6.4)', () => {
  it('matches CPU renderers', () => {
    for (const name of [
      'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
      'Google SwiftShader',
      'llvmpipe (LLVM 15.0.7, 256 bits)',
      'Mesa softpipe',
      'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'Software Rasterizer',
    ]) {
      expect(isSoftwareRenderer(name), name).toBe(true);
    }
  });

  it('keeps hardware and hidden renderers', () => {
    for (const name of [
      'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'Apple M2',
      'Mali-G78',
      'Mozilla',
      'WebKit WebGL',
      '',
      null,
    ]) {
      expect(isSoftwareRenderer(name), String(name)).toBe(false);
    }
  });
});
