import { describe, expect, it } from 'vitest';

import { noteMoment } from 'src/utils/note-moment.util';

describe('noteMoment', () => {
  it('neemt de eigen datum als die er is', () => {
    expect(noteMoment({ datum: '2026-10-01T09:00:00.000Z', createdAt: '2026-11-13T09:00:00.000Z' })).toBe(
      '2026-10-01T09:00:00.000Z',
    );
  });

  it('valt terug op de aanmaakdatum', () => {
    expect(noteMoment({ datum: null, createdAt: '2026-11-13T09:00:00.000Z' })).toBe('2026-11-13T09:00:00.000Z');
    expect(noteMoment({ createdAt: '2026-11-13T09:00:00.000Z' })).toBe('2026-11-13T09:00:00.000Z');
  });
});
