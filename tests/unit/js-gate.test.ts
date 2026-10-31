import { afterEach, describe, expect, it, vi } from 'vitest';

import { JS_GATE_SCRIPT } from '@/lib/js-gate';

function runGate(reduced: boolean) {
  const classList = new Set<string>();
  vi.stubGlobal('window', { matchMedia: () => ({ matches: reduced }) });
  vi.stubGlobal('document', {
    documentElement: { classList: { add: (name: string) => classList.add(name) } },
  });
  new Function(JS_GATE_SCRIPT)();
  return classList;
}

describe('JS_GATE_SCRIPT (§6.5)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('adds `js` when reduced motion is off', () => {
    expect(runGate(false).has('js')).toBe(true);
  });

  it('leaves <html> alone when reduced motion is on', () => {
    expect(runGate(true).has('js')).toBe(false);
  });
});
