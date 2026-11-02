import { describe, expect, it } from 'vitest';

import { QUALITY_LADDER } from '@/components/three/quality';

describe('hero quality ladder (§6.4)', () => {
  it('starts at full quality: bloom only on high, DPR within the 1.75 cap', () => {
    expect(QUALITY_LADDER.high[0]).toEqual({ bloom: true, dpr: [1, 1.75] });
    expect(QUALITY_LADDER.mid[0]).toEqual({ bloom: false, dpr: [1, 1.5] });
  });

  it('drops bloom first, then resolution, and never gets more expensive', () => {
    for (const ladder of Object.values(QUALITY_LADDER)) {
      for (let i = 1; i < ladder.length; i++) {
        expect(ladder[i].dpr[1]).toBeLessThanOrEqual(ladder[i - 1].dpr[1]);
        if (!ladder[i - 1].bloom) expect(ladder[i].bloom).toBe(false);
      }
    }
    expect(QUALITY_LADDER.high[1].bloom).toBe(false);
    expect(QUALITY_LADDER.high[1].dpr).toEqual(QUALITY_LADDER.high[0].dpr);
  });
});
