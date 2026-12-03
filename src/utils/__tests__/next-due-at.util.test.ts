import { describe, expect, it } from 'vitest';

import { nextDueAt } from 'src/utils/next-due-at.util';

describe('nextDueAt', () => {
  it('geeft de vroegste datum van de open taken', () => {
    expect(
      nextDueAt([
        { dueAt: '2026-11-20T08:00:00.000Z' },
        { dueAt: null },
        { dueAt: '2026-11-13T08:00:00.000Z' },
      ]),
    ).toBe('2026-11-13T08:00:00.000Z');
  });

  it('geeft niets zonder taken met een datum', () => {
    expect(nextDueAt([{ dueAt: null }])).toBeNull();
    expect(nextDueAt([])).toBeNull();
  });
});
