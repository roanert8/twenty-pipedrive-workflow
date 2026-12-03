import { describe, expect, it } from 'vitest';

import { parseSectionState } from 'src/utils/parse-section-state.util';

describe('parseSectionState', () => {
  it('leest een geldige stand', () => {
    expect(parseSectionState('{"gepland":false,"bronnen":true}')).toEqual({ gepland: false, bronnen: true });
  });

  it('negeert ongeldige waarden en kapotte opslag', () => {
    expect(parseSectionState('{"a":"ja","b":false}')).toEqual({ b: false });
    expect(parseSectionState('[true]')).toEqual({});
    expect(parseSectionState('{kapot')).toEqual({});
    expect(parseSectionState(null)).toEqual({});
  });
});
