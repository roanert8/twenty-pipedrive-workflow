import { describe, expect, it } from 'vitest';

import { parseBriefing } from 'src/front-components/utils/parse-briefing.util';

const MARKDOWN = `## Bedrijfsprofiel

- Wat het bedrijf doet: Levert techniek. ([bron](https://www.techniek.example.nl/))
- Wat het bedrijf doet: Doet ook onderhoud. ([bron](https://techniek.example.nl/service/))

## Recente ontwikkelingen

- 13 feb 2025: Nieuw gebouw. ([bron](https://nieuws.example.nl/a))

## Beslissers

- Directeur: Karel de Wit.

## Haakjes en openingszin

- Nieuw gebouw in Voorbeeldstad.
- Openingszin: Hoe regelt u de planning?

## Bronnen en wat niet is gevonden

- eigen site: [B1](https://techniek.example.nl/)
- Niet gevonden: Aantal medewerkers

Automatisch samengesteld; controleer vóór gebruik.

## E-mail

- Overgeslagen: er is geen persoon bekend.

## 06-nummer

- Geen 06-nummer gevonden. Geprobeerd: eigen bestand.

## Bedrijfsgegevens in Twenty

- Grootte: M\\_11\\_25 (zekerheid: HOOG) ([bron](https://techniek.example.nl/)).
- Sector: INSTALLATIE ([bron](https://techniek.example.nl/)).
- Techstack: PHP, WordPress ([bron](https://techniek.example.nl/)).

## 06-kandidaten (kalibratie)

- Iets anders`;

const parsed = parseBriefing(MARKDOWN);
const section = (key: string) => {
  const found = parsed.sections.find((item) => item.key === key);
  if (!found) throw new Error(`geen sectie ${key}`);
  return found;
};
const text = (key: string, index: number) =>
  section(key).items[index].inlines.map((inline) => inline.text).join('');

describe('parseBriefing', () => {
  it('zet de openingszin apart en laat de haakjes staan', () => {
    expect(parsed.opening).toBe('Hoe regelt u de planning?');
    expect(section('haakjes').items).toHaveLength(1);
  });

  it('zet de categorieën in de volgorde van de voorbereiding', () => {
    expect(parsed.sections.map((item) => item.key)).toEqual([
      'haakjes',
      'beslissers',
      'profiel',
      'gegevens',
      'recent',
      'contact',
      'overig-0',
      'niet-gevonden',
      'bronnen',
    ]);
  });

  it('laat de bron als klikbare link met het domein in de zin staan', () => {
    const [first] = section('profiel').items;
    expect(first.label).toBe('Wat het bedrijf doet');
    expect(text('profiel', 0)).toBe('Levert techniek. (techniek.example.nl)');
    expect(first.inlines).toContainEqual({ text: 'techniek.example.nl', href: 'https://www.techniek.example.nl/' });
    expect(first.sources).toEqual([]);
  });

  it('gebruikt de datum als label bij ontwikkelingen', () => {
    expect(section('recent').items[0].label).toBe('13 feb 2025');
  });

  it('knipt geen zinnen met een dubbele punt buiten de gelabelde categorieën', () => {
    expect(text('beslissers', 0)).toBe('Directeur: Karel de Wit.');
    expect(text('contact', 1)).toBe('Geen 06-nummer gevonden. Geprobeerd: eigen bestand.');
    expect(section('contact').items.map((item) => item.label)).toEqual(['E-mail', '06-nummer']);
  });

  it('maakt veldwaarden leesbaar, maar laat techniek met hoofdletters staan', () => {
    expect(text('gegevens', 0)).toBe('11 tot 25 medewerkers (zekerheid: hoog) (techniek.example.nl).');
    expect(text('gegevens', 1)).toBe('Installatie (techniek.example.nl).');
    expect(text('gegevens', 2)).toBe('PHP, WordPress (techniek.example.nl).');
  });

  it('splitst bronnen en wat niet is gevonden', () => {
    expect(text('niet-gevonden', 0)).toBe('Aantal medewerkers');
    expect(section('bronnen').items[0].label).toBe('Eigen site');
    expect(text('bronnen', 0)).toBe('techniek.example.nl');
  });

  it('haalt de waarschuwing uit de inhoud', () => {
    expect(parsed.disclaimer).toBe('Automatisch samengesteld; controleer vóór gebruik.');
  });

  it('leest de DMU-analyse en maakt contactgegevens klikbaar', () => {
    const dmu = parseBriefing(`## DMU-analyse

- Eigenaar of directeur: Jan Voorbeeld, oprichter. E-mail: niet gevonden. Telefoon: niet gevonden. ([bron](https://fabriek.example.nl/over-ons/))
- Beoordeling: Contactgegevens onvoldoende: geen e-mail.

## Alternatieve ingangen

- Piet Voorbeeld, commercial manager: Gaat over verkoop. ([bron](https://fabriek.example.nl/blogs/))
- Piet Voorbeeld, commercial manager: E-mail: frank@fabriek.example.nl
- Piet Voorbeeld, commercial manager: Telefoon: +31612345678
- Piet Voorbeeld, commercial manager: LinkedIn: [profiel](https://linkedin.com/in/example-frank)`);
    expect(dmu.sections.map((item) => item.key)).toEqual(['dmu', 'ingangen']);
    const [owner, verdict] = dmu.sections[0].items;
    expect(owner.label).toBe('Eigenaar of directeur');
    expect(owner.inlines).toContainEqual({ text: 'fabriek.example.nl', href: 'https://fabriek.example.nl/over-ons/' });
    expect(verdict.label).toBe('Beoordeling');
    const entries = dmu.sections[1].items;
    expect(new Set(entries.map((item) => item.label))).toEqual(
      new Set(['Piet Voorbeeld, commercial manager']),
    );
    expect(entries[1].inlines).toEqual([
      { text: 'E-mail: ' },
      { text: 'frank@fabriek.example.nl', href: 'mailto:frank@fabriek.example.nl' },
    ]);
    expect(entries[2].inlines[1].href).toBe('tel:+31612345678');
    expect(entries[3].inlines[1].href).toBe('https://linkedin.com/in/example-frank');
  });

  it('toont een notitie zonder kopjes als samenvatting', () => {
    const plain = parseBriefing('Losse tekst');
    expect(plain.sections.map((item) => item.title)).toEqual(['Samenvatting']);
    expect(plain.opening).toBeNull();
  });
});
