import { beforeEach, describe, expect, it, vi } from 'vitest';

const { rest, query } = vi.hoisted(() => ({
  rest: { create: vi.fn(), getOne: vi.fn(), update: vi.fn(), softDelete: vi.fn() },
  query: vi.fn(),
}));
vi.mock('src/utils/twenty-rest.util', () => ({ twentyRest: () => rest }));
vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
  },
}));

import {
  convertLeadToDeal,
  type Lead,
} from 'src/front-components/utils/convert-lead-to-deal.util';

const lead = (extra: Partial<Lead> = {}): Lead => ({
  id: 'l',
  naam: { firstName: '', lastName: '' },
  functie: null,
  bedrijfsnaam: 'Voorbeeld Groothandel BV',
  bedrijfsdomein: null,
  email: null,
  mobiel: null,
  vastNummer: null,
  linkedin: null,
  leadstatus: 'OPEN',
  nietBenaderen: false,
  ...extra,
});

const created = (resource: string) =>
  rest.create.mock.calls.filter(([name]) => name === resource).map(([, body]) => body);

describe('convertLeadToDeal', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    query.mockResolvedValue({
      companies: { edges: [] },
      people: { edges: [] },
      opportunities: { edges: [] },
    });
    rest.getOne.mockResolvedValue({ leadstatus: 'OPEN', dealId: null });
    rest.create.mockImplementation(async (resource: string) => ({ id: `${resource}-id` }));
  });

  it('maakt zonder persoon alleen een deal op het bedrijf', async () => {
    await expect(convertLeadToDeal(lead({ naam: { firstName: '-', lastName: '' } }))).resolves.toBe(
      'CREATED',
    );
    expect(created('people')).toEqual([]);
    expect(created('opportunities')[0]).toMatchObject({
      companyId: 'companies-id',
      pointOfContactId: null,
    });
    expect(rest.update).toHaveBeenCalledWith('leads/l', {
      leadstatus: 'OMGEZET',
      dealId: 'opportunities-id',
    });
  });

  it('koppelt zonder persoon aan een open deal van hetzelfde bedrijf', async () => {
    query.mockResolvedValue({
      companies: { edges: [] },
      people: { edges: [] },
      opportunities: { edges: [{ node: { id: 'open' } }] },
    });
    await expect(convertLeadToDeal(lead())).resolves.toBe('EXISTING_DEAL');
    expect(created('opportunities')).toEqual([]);
  });

  it('zet het vaste nummer op het bedrijf, zonder een bestaand nummer te overschrijven', async () => {
    const vastNummer = {
      primaryPhoneNumber: '320123456',
      primaryPhoneCallingCode: '+31',
      primaryPhoneCountryCode: 'NL',
    };
    await convertLeadToDeal(lead({ vastNummer }));
    expect(rest.update).toHaveBeenCalledWith('companies/companies-id', {
      vastNummer: { ...vastNummer, additionalPhones: [] },
    });

    rest.update.mockClear();
    rest.getOne.mockResolvedValue({
      leadstatus: 'OPEN',
      dealId: null,
      vastNummer: { primaryPhoneNumber: '201234567' },
    });
    await convertLeadToDeal(lead({ vastNummer }));
    expect(rest.update).not.toHaveBeenCalledWith('companies/companies-id', expect.anything());
  });

  it('kopieert de leadvelden naar een nieuwe deal', async () => {
    await convertLeadToDeal(
      lead({
        naam: { firstName: 'Jan', lastName: 'Vries' },
        functie: 'Directeur',
        email: { primaryEmail: 'jan@groothandel.example.nl' },
        bedrijfsdomein: 'groothandel.example.nl',
        plaats: 'Uden',
        sector: 'METAALBEWERKING',
        bedrijfsgrootte: 'M_26_50',
        kvkNummer: '12345678',
        verrijkingsstatus: 'VERRIJKT',
        importbron: 'lijst-november',
      }),
    );
    expect(created('opportunities')[0]).toMatchObject({
      name: 'Voorbeeld Groothandel BV',
      contactNaam: { firstName: 'Jan', lastName: 'Vries' },
      contactFunctie: 'Directeur',
      contactEmail: { primaryEmail: 'jan@groothandel.example.nl', additionalEmails: [] },
      bedrijfsnaam: 'Voorbeeld Groothandel BV',
      website: { primaryLinkUrl: 'groothandel.example.nl' },
      plaats: 'Uden',
      sector: 'METAALBEWERKING',
      bedrijfsgrootte: 'M_26_50',
      kvkNummer: '12345678',
      verrijkingsstatus: 'VERRIJKT',
      importbron: 'lijst-november',
    });
    expect(created('opportunities')[0]).not.toHaveProperty('leadstatus');
  });

  it('vult bij een bestaande deal alleen de lege velden', async () => {
    query.mockResolvedValue({
      companies: { edges: [] },
      people: { edges: [] },
      opportunities: { edges: [{ node: { id: 'open' } }] },
    });
    rest.getOne.mockImplementation(async (path: string) =>
      path === 'opportunities/open'
        ? { plaats: 'Veghel', sector: null, bedrijfsnaam: '' }
        : { leadstatus: 'OPEN', dealId: null },
    );
    await convertLeadToDeal(lead({ plaats: 'Uden', sector: 'MACHINEBOUW' }));
    expect(rest.update).toHaveBeenCalledWith('opportunities/open', {
      bedrijfsnaam: 'Voorbeeld Groothandel BV',
      sector: 'MACHINEBOUW',
    });
  });

  it('maakt met een naam wel een persoon aan', async () => {
    await convertLeadToDeal(lead({ naam: { firstName: 'Jan', lastName: 'Vries' } }));
    expect(created('people')).toHaveLength(1);
    expect(created('opportunities')[0]).toMatchObject({ pointOfContactId: 'people-id' });
  });
});
