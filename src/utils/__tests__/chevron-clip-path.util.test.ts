import { describe, expect, it } from 'vitest';

import { chevronClipPath } from 'src/utils/chevron-clip-path.util';

describe('chevronClipPath', () => {
  it('geeft het eerste segment een rechte linkerkant en een punt rechts', () => {
    expect(chevronClipPath(true, false)).toBe(
      'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)',
    );
  });

  it('geeft een middensegment een inkeping links en een punt rechts', () => {
    expect(chevronClipPath(false, false)).toBe(
      'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%, 10px 50%)',
    );
  });

  it('geeft het laatste segment een rechte rechterkant', () => {
    expect(chevronClipPath(false, true)).toBe('polygon(0 0, 100% 0, 100% 100%, 0 100%, 10px 50%)');
  });
});
