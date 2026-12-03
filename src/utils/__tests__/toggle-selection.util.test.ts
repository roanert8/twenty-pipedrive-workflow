import { describe, expect, it } from 'vitest';

import { toggleSelection } from 'src/utils/toggle-selection.util';

const ids = ['a', 'b', 'c', 'd'];

describe('toggleSelection', () => {
  it('wisselt een regel bij een gewone klik', () => {
    expect([...toggleSelection(new Set(), ids, 'b', null, false)]).toEqual(['b']);
    expect([...toggleSelection(new Set(['b']), ids, 'b', 'b', false)]).toEqual([]);
  });

  it('selecteert een reeks bij shift-klik, ook omgekeerd', () => {
    expect([...toggleSelection(new Set(['b']), ids, 'd', 'b', true)].sort()).toEqual(['b', 'c', 'd']);
    expect([...toggleSelection(new Set(['d']), ids, 'b', 'd', true)].sort()).toEqual(['b', 'c', 'd']);
  });

  it('valt zonder ankerpunt terug op een gewone klik', () => {
    expect([...toggleSelection(new Set(), ids, 'c', null, true)]).toEqual(['c']);
  });
});
