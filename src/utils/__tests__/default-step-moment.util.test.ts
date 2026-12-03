import { describe, expect, it } from 'vitest';

import { defaultStepMoment } from 'src/utils/default-step-moment.util';

describe('defaultStepMoment', () => {
  it('kiest de volgende werkdag, meeting een uur later', () => {
    const friday = new Date('2026-11-13T12:00:00.000Z');
    expect(defaultStepMoment('BELLEN', friday)).toBe('2026-11-16T08:00:00.000Z');
    expect(defaultStepMoment('MEETING', friday)).toBe('2026-11-16T09:00:00.000Z');
  });
});
