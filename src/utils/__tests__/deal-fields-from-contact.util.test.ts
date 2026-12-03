import { describe, expect, it } from 'vitest';

import { dealFieldsFromContact } from 'src/utils/deal-fields-from-contact.util';

describe('dealFieldsFromContact', () => {
  it('neemt persoon en bedrijf over in de dealvelden', () => {
    expect(
      dealFieldsFromContact({
        pointOfContact: {
          name: { firstName: 'Daan', lastName: 'Bakker' },
          jobTitle: 'Eigenaar',
          emails: { primaryEmail: 'daan@koffers.example.nl' },
          phones: {
            primaryPhoneNumber: '201234567',
            primaryPhoneCallingCode: '+31',
            primaryPhoneCountryCode: 'NL',
            additionalPhones: [{ number: '612345678', callingCode: '+31', countryCode: 'NL' }],
          },
          linkedinLink: { primaryLinkUrl: 'https://www.linkedin.com/in/example-daan' },
        },
        company: {
          name: 'Voorbeeld Koffers',
          domainName: { primaryLinkUrl: 'koffers.example.nl' },
          address: { addressCity: 'Zwolle' },
          sector: 'KUNSTSTOF',
          kvkNummer: '12345678',
          vastNummer: { primaryPhoneNumber: '384567890', primaryPhoneCallingCode: '+31' },
        },
      }),
    ).toEqual({
      contactNaam: { firstName: 'Daan', lastName: 'Bakker' },
      contactFunctie: 'Eigenaar',
      contactEmail: { primaryEmail: 'daan@koffers.example.nl', additionalEmails: [] },
      contactTelefoon: {
        primaryPhoneNumber: '612345678',
        primaryPhoneCallingCode: '+31',
        primaryPhoneCountryCode: 'NL',
        additionalPhones: [],
      },
      contactLinkedin: {
        primaryLinkUrl: 'https://www.linkedin.com/in/example-daan',
        primaryLinkLabel: '',
        secondaryLinks: [],
      },
      bedrijfsnaam: 'Voorbeeld Koffers',
      website: { primaryLinkUrl: 'koffers.example.nl', primaryLinkLabel: '', secondaryLinks: [] },
      vastNummer: {
        primaryPhoneNumber: '384567890',
        primaryPhoneCallingCode: '+31',
        primaryPhoneCountryCode: '',
        additionalPhones: [],
      },
      plaats: 'Zwolle',
      sector: 'KUNSTSTOF',
      kvkNummer: '12345678',
    });
  });

  it('zet een vast nummer van de persoon niet als mobiel en geeft niets zonder relaties', () => {
    expect(
      dealFieldsFromContact({
        pointOfContact: { phones: { primaryPhoneNumber: '201234567', primaryPhoneCallingCode: '+31' } },
      }),
    ).toEqual({});
    expect(dealFieldsFromContact({ pointOfContact: null, company: null })).toEqual({});
  });
});
