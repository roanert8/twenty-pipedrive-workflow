import { describe, expect, it } from 'vitest';

import { onlyEmptyDealFields } from 'src/utils/only-empty-deal-fields.util';

describe('onlyEmptyDealFields', () => {
  it('houdt alleen velden die op de deal leeg zijn', () => {
    const deal = {
      plaats: 'Uden',
      sector: null,
      contactEmail: { primaryEmail: '', additionalEmails: [] },
      contactTelefoon: { primaryPhoneNumber: '612345678' },
      website: { primaryLinkUrl: 'installatie.example.nl' },
      contactNaam: { firstName: '', lastName: '' },
    };
    const fields = {
      plaats: 'Amsterdam',
      sector: 'VOEDING',
      contactEmail: { primaryEmail: 'a@b.example.nl', additionalEmails: [] },
      contactTelefoon: { primaryPhoneNumber: '698765432' },
      website: { primaryLinkUrl: 'ander.nl' },
      contactNaam: { firstName: 'Sanne', lastName: 'Visser' },
      kvkNummer: '12345678',
    };
    expect(onlyEmptyDealFields(deal, fields)).toEqual({
      sector: 'VOEDING',
      contactEmail: { primaryEmail: 'a@b.example.nl', additionalEmails: [] },
      contactNaam: { firstName: 'Sanne', lastName: 'Visser' },
      kvkNummer: '12345678',
    });
  });

  it('geeft niets terug als alles al gevuld is', () => {
    expect(onlyEmptyDealFields({ plaats: 'Uden' }, { plaats: 'Amsterdam' })).toEqual({});
  });
});
