import { describe, expect, it } from 'vitest';

import { stageSince } from 'src/utils/stage-since.util';

describe('stageSince', () => {
  it('neemt het laatste moment van faseSinds, tijdlijn en aanmaken', () => {
    const created = '2026-11-01T00:00:00.000Z';
    expect(stageSince({ faseSinds: null, lastStageChange: 0, createdAt: created })).toBe(
      new Date(created).getTime(),
    );
    const later = new Date('2026-11-05T00:00:00.000Z').getTime();
    expect(stageSince({ faseSinds: '2026-11-03T00:00:00.000Z', lastStageChange: later, createdAt: created })).toBe(
      later,
    );
    expect(stageSince({ faseSinds: '2026-11-08T00:00:00.000Z', lastStageChange: later, createdAt: created })).toBe(
      new Date('2026-11-08T00:00:00.000Z').getTime(),
    );
  });
});
