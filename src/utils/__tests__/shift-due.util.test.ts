import { describe, expect, it } from 'vitest';

import { shiftDue } from 'src/utils/shift-due.util';

const now = new Date('2026-11-13T12:00:00.000Z');

describe('shiftDue', () => {
  it('zet een taak op morgen met dezelfde kloktijd', () => {
    expect(shiftDue('morgen', '2026-11-10T13:30:00.000Z', now)).toBe('2026-11-14T13:30:00.000Z');
  });

  it('zet een taak zonder datum op morgen 09:00', () => {
    expect(shiftDue('morgen', null, now)).toBe('2026-11-14T08:00:00.000Z');
  });

  it('schuift een week op, of plant over een week om 09:00', () => {
    expect(shiftDue('volgende-week', '2026-11-13T08:00:00.000Z', now)).toBe('2026-11-20T08:00:00.000Z');
    expect(shiftDue('volgende-week', null, now)).toBe('2026-11-20T08:00:00.000Z');
  });
});
