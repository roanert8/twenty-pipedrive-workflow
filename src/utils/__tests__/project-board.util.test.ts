import { describe, expect, it } from 'vitest';

import { companyLogoUrl } from 'src/utils/company-logo-url.util';
import { matchProjectSearch } from 'src/utils/match-project-search.util';

describe('companyLogoUrl', () => {
  it('haalt het domein uit een url', () => {
    expect(companyLogoUrl('https://www.onderdelen.example.nl/contact')).toBe('https://twenty-icons.com/onderdelen.example.nl');
  });

  it('geeft niets zonder domein', () => {
    expect(companyLogoUrl('')).toBeNull();
    expect(companyLogoUrl(null)).toBeNull();
  });
});

describe('matchProjectSearch', () => {
  const project = { name: 'Website', bedrijf: { name: 'Voorbeeld Onderdelen' }, volgendeStap: 'Offerte sturen' };

  it('zoekt in naam, bedrijf en volgende stap', () => {
    expect(matchProjectSearch('web', project)).toBe(true);
    expect(matchProjectSearch('ONDERDELEN', project)).toBe(true);
    expect(matchProjectSearch('offerte', project)).toBe(true);
  });

  it('matcht niets bij leeg of onbekend', () => {
    expect(matchProjectSearch('  ', project)).toBe(false);
    expect(matchProjectSearch('xyz', project)).toBe(false);
  });
});
