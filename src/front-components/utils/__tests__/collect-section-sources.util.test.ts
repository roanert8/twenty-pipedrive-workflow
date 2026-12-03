import { describe, expect, it } from 'vitest';

import { collectSectionSources } from 'src/front-components/utils/collect-section-sources.util';
import type { BriefingItem } from 'src/types/briefing';

const item = (...hrefs: string[]): BriefingItem => ({
  label: null,
  inlines: [{ text: 'Tekst' }],
  sources: hrefs.map((href) => ({ text: 'bron', href })),
});

describe('collectSectionSources', () => {
  it('neemt elk adres één keer, met een kort label', () => {
    const result = collectSectionSources([
      item('https://www.fabriek.example.nl/over-ons/', 'https://fabriek.example.nl/blogs/x?utm=1'),
      item('https://www.fabriek.example.nl/over-ons/'),
    ]);
    expect(result.map((source) => source.text)).toEqual(['fabriek.example.nl/over-ons', 'fabriek.example.nl/blogs/x']);
    expect(result[0].href).toBe('https://www.fabriek.example.nl/over-ons/');
  });

  it('kort lange adressen in en slaat links zonder adres over', () => {
    const long = `https://example.nl/${'a'.repeat(80)}`;
    const result = collectSectionSources([item(long), { label: null, inlines: [], sources: [{ text: 'x' }] }]);
    expect(result).toHaveLength(1);
    expect(result[0].text.length).toBe(48);
    expect(result[0].text.endsWith('…')).toBe(true);
  });
});
