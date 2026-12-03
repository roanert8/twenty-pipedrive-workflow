import { describe, expect, it } from 'vitest';

import { rotChanges } from 'src/utils/rot-changes.util';

describe('rotChanges', () => {
  const records = [
    { id: 'a', fase: 'STANDAARD', dagen: 14 },
    { id: 'b', fase: 'PROSPECT', dagen: 7 },
  ];

  it('maakt nieuwe fases aan en werkt gewijzigde bij', () => {
    expect(rotChanges(records, { STANDAARD: '14', PROSPECT: '10', MEETING: '5' })).toEqual([
      { kind: 'update', id: 'b', dagen: 10 },
      { kind: 'create', fase: 'MEETING', dagen: 5 },
    ]);
  });

  it('wist een waarde bij een leeg of ongeldig veld en slaat lege nieuwe velden over', () => {
    expect(rotChanges(records, { PROSPECT: '', MEETING: '', STANDAARD: 'nul' })).toEqual([
      { kind: 'update', id: 'b', dagen: null },
      { kind: 'update', id: 'a', dagen: null },
    ]);
  });
});
