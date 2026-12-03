import { describe, expect, it } from 'vitest';

import { amsterdamNineAm } from 'src/utils/amsterdam-nine-am.util';

describe('amsterdamNineAm', () => {
  it('houdt rekening met winter- en zomertijd', () => {
    expect(amsterdamNineAm('2026-11-10')).toBe('2026-11-10T08:00:00.000Z');
    expect(amsterdamNineAm('2026-07-01')).toBe('2026-07-01T07:00:00.000Z');
  });
});
