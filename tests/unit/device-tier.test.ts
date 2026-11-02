import { describe, expect, it } from 'vitest';

import { resolveDeviceTier, type DeviceCapabilities } from '@/hooks/useDeviceTier';

const desktop: DeviceCapabilities = {
  reducedMotion: false,
  mobile: false,
  memory: 8,
  cores: 8,
  webgl2: true,
};

describe('resolveDeviceTier (§6.4, A17)', () => {
  it('is high on a capable desktop', () => {
    expect(resolveDeviceTier(desktop)).toBe('high');
  });

  it('is low for each low-tier condition', () => {
    expect(resolveDeviceTier({ ...desktop, reducedMotion: true })).toBe('low');
    expect(resolveDeviceTier({ ...desktop, mobile: true })).toBe('low');
    expect(resolveDeviceTier({ ...desktop, memory: 4 })).toBe('low');
    expect(resolveDeviceTier({ ...desktop, memory: 2 })).toBe('low');
    expect(resolveDeviceTier({ ...desktop, webgl2: false })).toBe('low');
  });

  it('is mid on modest hardware', () => {
    expect(resolveDeviceTier({ ...desktop, cores: 4 })).toBe('mid');
    expect(resolveDeviceTier({ ...desktop, memory: 6 })).toBe('mid');
  });

  it('treats unknown memory (Firefox, Safari) by CPU alone', () => {
    expect(resolveDeviceTier({ ...desktop, memory: undefined })).toBe('high');
    expect(resolveDeviceTier({ ...desktop, memory: undefined, cores: 4 })).toBe('mid');
  });
});
