import { describe, expect, it } from 'vitest';

import { buildCompanyRows } from 'src/front-components/utils/build-lead-overview-rows.util';
import { parseNoteMarkdown } from 'src/front-components/utils/parse-note-markdown.util';
import { pickLeadBriefing } from 'src/front-components/utils/pick-lead-briefing.util';
import { resolveLeadCompany } from 'src/front-components/utils/resolve-lead-company.util';
import type { LeadCompany, LeadNote, LeadOverviewRecord } from 'src/types/lead-overview';

const note = (id: string, title: string | null, createdAt: string): LeadNote => ({
  id,
  title,
  createdAt,
  body: null,
});

const lead = (extra: Partial<LeadOverviewRecord> = {}): LeadOverviewRecord => ({
  id: 'l',
  naam: null,
  functie: null,
  email: null,
  mobiel: null,
  vastNummer: null,
  linkedin: null,
  bedrijfsnaam: null,
  bedrijfsdomein: null,
  bedrijf: null,
  leadstatus: null,
  verrijkingsstatus: null,
  verrijktOp: null,
  verrijkingsbron: null,
  herkomstMobiel: null,
  importbron: null,
  nietBenaderen: null,
  ...extra,
});

const company: LeadCompany = {
  id: 'c',
  name: 'Voorbeeld Software',
  domainName: { primaryLinkUrl: 'https://software.example.nl' },
  address: { addressCity: 'Voorbeeldstad' },
  grootte: 'M_11_25',
  zekerheidGrootte: 'HOOG',
  sector: 'SOFTWARE',
  techstack: 'Laravel',
  linkedinLink: { primaryLinkUrl: 'https://linkedin.com/company/voorbeeld-software' },
};

describe('pickLeadBriefing', () => {
  it('kiest de nieuwste briefing en laat oudere briefings uit de overige notities', () => {
    const result = pickLeadBriefing([
      note('oud', 'Briefing Jan', '2026-11-01T10:00:00Z'),
      note('los', 'Belnotitie', '2026-11-05T10:00:00Z'),
      note('nieuw', 'Briefing Jan', '2026-11-03T10:00:00Z'),
    ]);
    expect(result.briefing?.id).toBe('nieuw');
    expect(result.otherNotes.map((item) => item.id)).toEqual(['los']);
  });

  it('telt alleen titels die met Briefing beginnen', () => {
    const result = pickLeadBriefing([
      note('a', 'Geen Briefing', '2026-11-01T10:00:00Z'),
      note('b', null, '2026-11-02T10:00:00Z'),
    ]);
    expect(result.briefing).toBeNull();
    expect(result.otherNotes).toHaveLength(2);
  });

  it('geeft niets terug zonder notities', () => {
    expect(pickLeadBriefing([])).toEqual({ briefing: null, otherNotes: [] });
  });
});

describe('bedrijfsgegevens in de leadweergave', () => {
  it('toont adres, algemeen nummer, algemene e-mail en KVK met klikbare links', () => {
    const view = resolveLeadCompany(
      lead({
        bedrijf: {
          ...company,
          address: { addressStreet1: 'Voorbeeldstraat 1', addressPostcode: '1234 AB', addressCity: 'Voorbeeldstad' },
          algemeenEmail: { primaryEmail: 'info@software.example.nl' },
          vastNummer: { primaryPhoneNumber: '100000000', primaryPhoneCallingCode: '+31' },
          kvkNummer: '12345678',
        },
      }),
    );
    const rows = buildCompanyRows(view!);
    const row = (label: string) => rows.find((item) => item.label === label);
    expect(row('Adres')?.text).toBe('Voorbeeldstraat 1, 1234 AB Voorbeeldstad');
    expect(row('Plaats')).toBeUndefined();
    expect(row('Algemeen nummer')).toMatchObject({ text: '+31100000000', href: 'tel:+31100000000' });
    expect(row('Algemeen e-mail')).toMatchObject({ href: 'mailto:info@software.example.nl' });
    expect(row('KVK')?.text).toBe('12345678');
  });

  it('laat lege bedrijfsgegevens weg en toont dan de plaats', () => {
    const rows = buildCompanyRows(resolveLeadCompany(lead({ bedrijf: company }))!);
    expect(rows.map((item) => item.label)).not.toContain('Algemeen nummer');
    expect(rows.map((item) => item.label)).not.toContain('KVK');
    expect(rows.find((item) => item.label === 'Plaats')?.text).toBe('Voorbeeldstad');
  });
});

describe('resolveLeadCompany', () => {
  it('gebruikt de gekoppelde relatie boven de leadvelden', () => {
    const view = resolveLeadCompany(
      lead({ bedrijf: company, bedrijfsnaam: 'Oude naam', bedrijfsdomein: 'oud.nl' }),
    );
    expect(view).toMatchObject({
      id: 'c',
      name: 'Voorbeeld Software',
      website: 'https://software.example.nl',
      city: 'Voorbeeldstad',
      linkedin: 'https://linkedin.com/company/voorbeeld-software',
    });
  });

  it('valt zonder koppeling terug op bedrijfsnaam en bedrijfsdomein', () => {
    const view = resolveLeadCompany(lead({ bedrijfsnaam: ' Acme ', bedrijfsdomein: 'acme.example' }));
    expect(view).toMatchObject({ id: null, name: 'Acme', website: 'acme.example', sector: null });
  });

  it('vult een leeg veld van de koppeling aan uit de lead', () => {
    const view = resolveLeadCompany(
      lead({
        bedrijf: { ...company, name: '', domainName: null },
        bedrijfsnaam: 'Acme',
        bedrijfsdomein: 'acme.example',
      }),
    );
    expect(view).toMatchObject({ id: 'c', name: 'Acme', website: 'acme.example' });
  });

  it('geeft null als er niets bekend is', () => {
    expect(resolveLeadCompany(lead())).toBeNull();
  });
});

describe('rijen', () => {
  it('toont keuzewaarden met hun naam en linkt naar het bedrijf', () => {
    const view = resolveLeadCompany(lead({ bedrijf: company }));
    const rows = buildCompanyRows(view as NonNullable<typeof view>);
    expect(rows.find((row) => row.label === 'Naam')?.record).toEqual({
      objectNameSingular: 'company',
      objectRecordId: 'c',
    });
    expect(rows.find((row) => row.label === 'Grootte')?.text).toBe('11-25');
    expect(rows.find((row) => row.label === 'Zekerheid grootte')?.text).toBe('Hoog');
  });
});

describe('parseNoteMarkdown', () => {
  it('leest koppen, opsommingen, links en escapes', () => {
    expect(
      parseNoteMarkdown('## Profiel\n\n- Klant I\\&O. ([bron](https://a.nl/x))\nGewone **tekst**'),
    ).toEqual([
      { kind: 'heading', inlines: [{ text: 'Profiel' }] },
      {
        kind: 'bullet',
        inlines: [{ text: 'Klant I&O. (' }, { text: 'bron', href: 'https://a.nl/x' }, { text: ')' }],
      },
      { kind: 'text', inlines: [{ text: 'Gewone tekst' }] },
    ]);
  });

  it('maakt van andere protocollen geen link', () => {
    expect(parseNoteMarkdown('[x](javascript:alert)')[0].inlines).toEqual([
      { text: '[x](javascript:alert)' },
    ]);
  });
});
