import { describe, expect, it } from 'vitest';

import { normalizeDomain } from 'src/utils/normalize-domain.util';

describe('normalizeDomain', () => {
  it('maakt url en domein gelijk', () => {
    expect(normalizeDomain('https://www.Voorbeeld.nl/contact')).toBe('voorbeeld.nl');
    expect(normalizeDomain('voorbeeld.nl')).toBe('voorbeeld.nl');
  });

  it('geeft niets bij leeg', () => {
    expect(normalizeDomain('  ')).toBeNull();
    expect(normalizeDomain(null)).toBeNull();
  });
});
