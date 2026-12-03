import { describe, expect, it } from 'vitest';

import { leadFromDeal } from 'src/utils/lead-from-deal.util';

describe('leadFromDeal', () => {
  it('maakt een omgezette, gekoppelde lead uit bedrijf en contactpersoon', () => {
    expect(
      leadFromDeal({
        id: 'deal-1',
        name: 'Voorbeeld Koffers',
        company: { name: 'Voorbeeld Koffers B.V.', domainName: { primaryLinkUrl: 'https://www.Koffers.example.nl/' } },
        pointOfContact: {
          name: { firstName: 'Daan', lastName: 'Bakker' },
          jobTitle: 'Eigenaar',
          emails: { primaryEmail: 'daan@koffers.example.nl' },
          linkedinLink: { primaryLinkUrl: 'https://www.linkedin.com/in/example-daan' },
        },
      }),
    ).toEqual({
      naam: { firstName: 'Daan', lastName: 'Bakker' },
      functie: 'Eigenaar',
      bedrijfsnaam: 'Voorbeeld Koffers B.V.',
      bedrijfsdomein: 'koffers.example.nl',
      email: { primaryEmail: 'daan@koffers.example.nl', additionalEmails: [] },
      linkedin: {
        primaryLinkUrl: 'https://www.linkedin.com/in/example-daan',
        primaryLinkLabel: '',
        secondaryLinks: [],
      },
      importbron: 'Deal (knop Verrijken)',
      leadstatus: 'OMGEZET',
      dealId: 'deal-1',
      verrijkenGevraagd: true,
    });
  });

  it('valt zonder bedrijf en persoon terug op de dealnaam', () => {
    const lead = leadFromDeal({ id: 'd', name: 'Losse deal', company: null, pointOfContact: null });
    expect(lead).toMatchObject({
      naam: { firstName: '', lastName: '' },
      functie: null,
      bedrijfsnaam: 'Losse deal',
      bedrijfsdomein: null,
      dealId: 'd',
    });
    expect(lead).not.toHaveProperty('email');
  });
});
