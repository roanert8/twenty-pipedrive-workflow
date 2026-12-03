import { describe, expect, it } from 'vitest';

import { dealFieldsFromLead } from 'src/utils/deal-fields-from-lead.util';

const phone = (number: string) => ({
  primaryPhoneNumber: number,
  primaryPhoneCallingCode: '+31',
  primaryPhoneCountryCode: 'NL',
});

describe('dealFieldsFromLead', () => {
  it('neemt alle gedeelde velden over, met de hergebruikte dealvelden', () => {
    expect(
      dealFieldsFromLead({
        naam: { firstName: 'Sanne', lastName: 'Visser' },
        functie: 'Eigenaar',
        email: { primaryEmail: 'sanne@example.nl' },
        mobiel: phone('612345678'),
        linkedin: { primaryLinkUrl: 'https://www.linkedin.com/in/example-sanne' },
        herkomstContact: 'website',
        bedrijfsnaam: 'Voorbeeld Catering',
        bedrijfsdomein: 'catering.example.nl',
        vastNummer: phone('201234567'),
        plaats: 'Amsterdam',
        bedrijfsgrootte: 'M_11_25',
        sector: 'VOEDING',
        kvkNummer: '12345678',
        verrijkingsstatus: 'VERRIJKT',
        verrijktOp: '2026-11-10T10:00:00.000Z',
        verrijkingsbron: 'serper',
        herkomstMobiel: 'https://example.nl/team',
        importbron: 'lijst-november',
      }),
    ).toEqual({
      contactNaam: { firstName: 'Sanne', lastName: 'Visser' },
      contactFunctie: 'Eigenaar',
      contactEmail: { primaryEmail: 'sanne@example.nl', additionalEmails: [] },
      contactTelefoon: { ...phone('612345678'), additionalPhones: [] },
      contactLinkedin: {
        primaryLinkUrl: 'https://www.linkedin.com/in/example-sanne',
        primaryLinkLabel: '',
        secondaryLinks: [],
      },
      herkomstContact: 'website',
      bedrijfsnaam: 'Voorbeeld Catering',
      website: { primaryLinkUrl: 'catering.example.nl', primaryLinkLabel: '', secondaryLinks: [] },
      vastNummer: { ...phone('201234567'), additionalPhones: [] },
      plaats: 'Amsterdam',
      bedrijfsgrootte: 'M_11_25',
      sector: 'VOEDING',
      kvkNummer: '12345678',
      verrijkingsstatus: 'VERRIJKT',
      verrijktOp: '2026-11-10T10:00:00.000Z',
      verrijkingsbron: 'serper',
      herkomstMobiel: 'https://example.nl/team',
      importbron: 'lijst-november',
    });
  });

  it('laat lege leadvelden weg, ook een naam zonder letters', () => {
    expect(
      dealFieldsFromLead({
        naam: { firstName: '-', lastName: '' },
        functie: '  ',
        email: { primaryEmail: '' },
        mobiel: { primaryPhoneNumber: '', primaryPhoneCallingCode: '+31', primaryPhoneCountryCode: 'NL' },
        linkedin: null,
        plaats: 'Uden',
      }),
    ).toEqual({ plaats: 'Uden' });
  });
});
