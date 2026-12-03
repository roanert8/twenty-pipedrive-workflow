import { describe, expect, it } from 'vitest';

import { matchesTaskDueFilter } from 'src/utils/task-due-filter.util';

// Maandag 9 november 2026.
const now = new Date('2026-11-09T10:00:00.000Z');

describe('matchesTaskDueFilter', () => {
  it('splitst te laat en vandaag op de Nederlandse kalenderdag', () => {
    expect(matchesTaskDueFilter('LATE', '2026-11-08T22:59:00.000Z', now)).toBe(true);
    expect(matchesTaskDueFilter('TODAY', '2026-11-08T23:30:00.000Z', now)).toBe(true);
    expect(matchesTaskDueFilter('LATE', '2026-11-08T23:30:00.000Z', now)).toBe(false);
  });

  it('kent morgen en rekent die ook tot deze week', () => {
    expect(matchesTaskDueFilter('TOMORROW', '2026-11-10T08:00:00.000Z', now)).toBe(true);
    expect(matchesTaskDueFilter('THIS_WEEK', '2026-11-10T08:00:00.000Z', now)).toBe(true);
  });

  it('eindigt deze week op zondag en begint komende daarna', () => {
    expect(matchesTaskDueFilter('THIS_WEEK', '2026-11-15T08:00:00.000Z', now)).toBe(true);
    expect(matchesTaskDueFilter('UPCOMING', '2026-11-15T08:00:00.000Z', now)).toBe(false);
    expect(matchesTaskDueFilter('UPCOMING', '2026-11-16T08:00:00.000Z', now)).toBe(true);
  });

  it('zet taken zonder datum alleen in komende en alles', () => {
    expect(matchesTaskDueFilter('UPCOMING', null, now)).toBe(true);
    expect(matchesTaskDueFilter('ALL', null, now)).toBe(true);
    expect(matchesTaskDueFilter('THIS_WEEK', null, now)).toBe(false);
  });
});
