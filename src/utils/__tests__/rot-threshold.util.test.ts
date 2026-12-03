import { describe, expect, it } from 'vitest';

import { rotThreshold } from 'src/utils/rot-threshold.util';

describe('rotThreshold', () => {
  const drempels = [
    { fase: 'STANDAARD', dagen: 14 },
    { fase: 'PROSPECT', dagen: 7 },
    { fase: 'MEETING', dagen: 0 },
  ];

  it('gebruikt de eigen drempel van de fase', () => {
    expect(rotThreshold('PROSPECT', drempels)).toBe(7);
  });

  it('valt terug op STANDAARD bij geen of een ongeldige waarde', () => {
    expect(rotThreshold('PROPOSAL', drempels)).toBe(14);
    expect(rotThreshold('MEETING', drempels)).toBe(14);
  });

  it('geeft geen drempel als er niets is ingesteld', () => {
    expect(rotThreshold('PROSPECT', [])).toBeNull();
  });
});
