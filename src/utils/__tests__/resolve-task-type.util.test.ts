import { describe, expect, it } from 'vitest';

import { resolveTaskType } from 'src/utils/resolve-task-type.util';

describe('resolveTaskType', () => {
  it('gebruikt het veld als dat gevuld is', () => {
    expect(resolveTaskType({ title: 'Bellen: Eva', activiteitType: 'MEETING' })).toBe('MEETING');
  });

  it('valt terug op de titel', () => {
    expect(resolveTaskType({ title: 'Bellen: Eva', activiteitType: null })).toBe('BELLEN');
    expect(resolveTaskType({ title: 'Offerte maken', activiteitType: null })).toBe('TAAK');
  });
});
