import { describe, expect, it } from 'vitest';

import { buildDealContactRows } from 'src/front-components/utils/build-deal-contact-rows.util';

const row = (rows: { label: string; text: string }[], label: string) =>
  rows.find((item) => item.label === label)?.text;

describe('buildDealContactRows', () => {
  it('toont alleen wat niet al in Lead-gegevens staat, ook zonder bedrijf', () => {
    const rows = buildDealContactRows({ pointOfContact: null, company: null });
    expect(rows.company.map((item) => item.label)).toEqual(['Adres', 'Algemene e-mail', 'LinkedIn']);
    expect(rows.company.every((item) => item.text === '-')).toBe(true);
  });

  it('voegt adres en plaats samen en maakt e-mail en LinkedIn klikbaar', () => {
    const { company } = buildDealContactRows({
      pointOfContact: null,
      company: {
        domainName: { primaryLinkUrl: 'techniek.example.nl' },
        linkedinLink: { primaryLinkUrl: 'linkedin.com/company/voorbeeld-techniek' },
        address: { addressStreet1: 'Voorbeeldstraat 1', addressPostcode: '1234 AB', addressCity: 'Voorbeeldstad' },
        sector: 'INSTALLATIE',
        algemeenEmail: { primaryEmail: 'info@techniek.example.nl' },
        vastNummer: null,
      },
    });
    expect(row(company, 'Adres')).toBe('Voorbeeldstraat 1, 1234 AB Voorbeeldstad');
    expect(company.find((item) => item.label === 'Algemene e-mail')?.href).toBe('mailto:info@techniek.example.nl');
    expect(company.find((item) => item.label === 'LinkedIn')?.href).toBe(
      'https://linkedin.com/company/voorbeeld-techniek',
    );
  });
});
