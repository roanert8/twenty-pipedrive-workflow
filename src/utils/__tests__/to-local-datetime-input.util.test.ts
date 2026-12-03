import { describe, expect, it } from 'vitest';

import { toLocalDatetimeInput } from 'src/utils/to-local-datetime-input.util';

describe('toLocalDatetimeInput', () => {
  it('geeft een waarde die terugrekent naar hetzelfde moment', () => {
    const iso = '2026-11-12T08:00:00.000Z';
    const value = toLocalDatetimeInput(iso);
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(new Date(value).toISOString()).toBe(iso);
  });

  it('is leeg zonder geldige datum', () => {
    expect(toLocalDatetimeInput(null)).toBe('');
    expect(toLocalDatetimeInput('geen datum')).toBe('');
  });
});
