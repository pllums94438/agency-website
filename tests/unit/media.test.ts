import { describe, expect, it } from 'vitest';

import { fitHeight } from '@/lib/media';

describe('fitHeight', () => {
  it('scales an upload to the displayed height, keeping the aspect ratio', () => {
    expect(fitHeight({ width: 2400, height: 600 }, 28)).toEqual({ width: 112, height: 28 });
    expect(fitHeight({ width: 333, height: 100 }, 32)).toEqual({ width: 107, height: 32 });
  });

  it('never returns a zero width', () => {
    expect(fitHeight({ width: 1, height: 1000 }, 28)).toEqual({ width: 1, height: 28 });
  });
});
