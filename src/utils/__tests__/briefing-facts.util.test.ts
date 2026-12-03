import { describe, expect, it } from 'vitest';

import { briefingFacts } from 'src/utils/briefing-facts.util';

describe('briefingFacts', () => {
  it('maakt compacte kerngegevens met klikbare links', () => {
    expect(
      briefingFacts({
        naam: 'Sanne Visser',
        functie: 'Sales Account Manager',
        bedrijf: 'Voorbeeld Catering',
        plaats: 'Voorbeeldstad',
        sector: 'OVERIG',
        grootte: 'M_11_25',
        website: 'catering.example.com',
        linkedin: 'nl.linkedin.com/in/example-sanne',
      }),
    ).toEqual([
      { key: 'persoon', text: 'Sanne Visser, Sales Account Manager' },
      { key: 'bedrijf', text: 'Voorbeeld Catering · Voorbeeldstad' },
      { key: 'sector', text: 'Overig · 11-25 medewerkers' },
      { key: 'website', text: 'catering.example.com', href: 'https://catering.example.com' },
      { key: 'linkedin', text: 'LinkedIn', href: 'https://nl.linkedin.com/in/example-sanne' },
    ]);
  });

  it('laat lege gegevens weg', () => {
    expect(briefingFacts({ bedrijf: 'Voorbeeld Koffers', plaats: '  ' })).toEqual([
      { key: 'bedrijf', text: 'Voorbeeld Koffers' },
    ]);
  });
});
