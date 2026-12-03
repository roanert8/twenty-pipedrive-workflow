import {
  type NoteInline,
  parseNoteMarkdown,
} from 'src/front-components/utils/parse-note-markdown.util';
import type {
  BriefingItem,
  BriefingLayout,
  BriefingSection,
  ParsedBriefing,
} from 'src/types/briefing';

type RawSection = { title: string; items: BriefingItem[] };
type Definition = {
  key: string;
  title: string;
  layout: BriefingLayout;
  labels: 'text' | 'heading' | 'none';
  sources: string[];
};

const DISCLAIMER = /^Automatisch samengesteld/i;
const LABEL = /^([^:]{2,60}):\s*(.*)$/;
const OPENING = /^Openingszin:\s*/i;
const CONTACT_TOKEN = /([\w.%+-]+@[\w.-]+\.[a-z]{2,})|(\+\d{9,14})/gi;
const WITH_CONTACT_LINKS = new Set(['dmu', 'ingangen']);
const BRONNEN = 'bronnen en wat niet is gevonden';

// De volgorde is die van de voorbereiding: eerst het gesprek, dan het bedrijf.
const DEFINITIONS: Definition[] = [
  { key: 'haakjes', title: 'Haakjes', layout: 'list', labels: 'none', sources: ['haakjes en openingszin'] },
  { key: 'kansen', title: 'Kansen voor ons aanbod', layout: 'list', labels: 'none', sources: ['kansen voor ons aanbod'] },
  { key: 'dmu', title: 'DMU-analyse', layout: 'groups', labels: 'text', sources: ['dmu-analyse'] },
  { key: 'ingangen', title: 'Alternatieve ingangen', layout: 'groups', labels: 'text', sources: ['alternatieve ingangen'] },
  { key: 'beslissers', title: 'Beslissers', layout: 'list', labels: 'none', sources: ['beslissers'] },
  { key: 'profiel', title: 'Bedrijfsprofiel', layout: 'groups', labels: 'text', sources: ['bedrijfsprofiel'] },
  { key: 'gegevens', title: 'Bedrijfsgegevens', layout: 'rows', labels: 'text', sources: ['bedrijfsgegevens in twenty'] },
  { key: 'recent', title: 'Recente ontwikkelingen', layout: 'rows', labels: 'text', sources: ['recente ontwikkelingen'] },
  { key: 'systemen', title: 'Systemen en werkwijze', layout: 'list', labels: 'none', sources: ['systemen en werkwijze'] },
  { key: 'contact', title: 'E-mail en 06-nummer', layout: 'groups', labels: 'heading', sources: ['e-mail', '06-nummer'] },
];
const KNOWN = new Set([...DEFINITIONS.flatMap((item) => item.sources), BRONNEN]);

const normalize = (title: string) => title.trim().toLowerCase();
const textOf = (inlines: NoteInline[]) => inlines.map((inline) => inline.text).join('');
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const shortUrl = (href: string) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const hostOf = (href: string) => shortUrl(href).split(/[/?#]/)[0];

// Bronnen blijven als klikbare link in de zin staan. Een link met de tekst "bron" (oude briefings)
// krijgt het domein als tekst, zodat je ziet waar het vandaan komt.
const toItem = (inlines: NoteInline[]): BriefingItem => ({
  label: null,
  inlines: inlines
    .map((inline) =>
      inline.href && normalize(inline.text) === 'bron' ? { text: hostOf(inline.href), href: inline.href } : inline,
    )
    .filter((inline) => inline.href || !/^\s*$/.test(inline.text)),
  sources: [],
});

const readSections = (markdown: string): { raw: RawSection[]; disclaimer: string | null } => {
  const raw: RawSection[] = [];
  let disclaimer: string | null = null;
  for (const block of parseNoteMarkdown(markdown)) {
    if (block.kind === 'heading') {
      raw.push({ title: textOf(block.inlines).trim(), items: [] });
      continue;
    }
    if (block.kind === 'text' && DISCLAIMER.test(textOf(block.inlines))) {
      disclaimer = textOf(block.inlines).trim();
      continue;
    }
    if (raw.length === 0) raw.push({ title: 'Samenvatting', items: [] });
    raw[raw.length - 1].items.push(toItem(block.inlines));
  }
  return { raw, disclaimer };
};

const withLabel = (item: BriefingItem): BriefingItem => {
  const [first, ...rest] = item.inlines;
  const match = first && !first.href ? first.text.match(LABEL) : null;
  if (!match) return item;
  return {
    ...item,
    label: capitalize(match[1].trim()),
    inlines: match[2] ? [{ text: match[2] }, ...rest] : rest,
  };
};

// E-mailadressen en telefoonnummers klikbaar maken.
const linkContacts = (item: BriefingItem): BriefingItem => ({
  ...item,
  inlines: item.inlines.flatMap((inline) => {
    if (inline.href) return [inline];
    const parts: NoteInline[] = [];
    let position = 0;
    for (const match of inline.text.matchAll(CONTACT_TOKEN)) {
      if (match.index > position) parts.push({ text: inline.text.slice(position, match.index) });
      parts.push({ text: match[0], href: match[1] ? `mailto:${match[0]}` : `tel:${match[0]}` });
      position = match.index + match[0].length;
    }
    if (position < inline.text.length) parts.push({ text: inline.text.slice(position) });
    return parts;
  }),
});

// Veldwaarden uit Twenty leesbaar maken, zoals M_11_25 en INSTALLATIE.
const prettyField = (item: BriefingItem): BriefingItem => {
  const [first, ...rest] = item.inlines;
  if (!first || first.href) return item;
  let text = first.text
    .replace(/\b[A-Z]+_(\d+)_(\d+)\b/g, '$1 tot $2 medewerkers')
    .replace(/\b[A-Z]+_(\d+)_(?:PLUS|MEER)\b/g, '$1 of meer medewerkers')
    .replace(/\b(zekerheid: )([A-Z]+)\b/g, (_, prefix: string, value: string) => prefix + value.toLowerCase());
  if (item.label === 'Sector') {
    text = text.replace(/^[A-Z][A-Z_]+\b/, (value) => capitalize(value.toLowerCase().replace(/_/g, ' ')));
  }
  return { ...item, inlines: [{ text }, ...rest] };
};

const buildSection = (definition: Definition, raw: RawSection[]): BriefingSection => {
  const items = raw
    .filter((section) => definition.sources.includes(normalize(section.title)))
    .flatMap((section) =>
      section.items.map((item) => {
        if (definition.labels === 'heading') return { ...item, label: section.title };
        return definition.labels === 'text' ? withLabel(item) : item;
      }),
    );
  const linked = WITH_CONTACT_LINKS.has(definition.key) ? items.map(linkContacts) : items;
  return {
    key: definition.key,
    title: definition.title,
    layout: definition.layout,
    items: definition.key === 'gegevens' ? linked.map(prettyField) : linked,
  };
};

const splitSources = (raw: RawSection[]): BriefingSection[] => {
  const items = raw
    .filter((section) => normalize(section.title) === BRONNEN)
    .flatMap((section) => section.items.map(withLabel));
  const missing = items.filter((item) => item.label === 'Niet gevonden');
  const found = items
    .filter((item) => item.label !== 'Niet gevonden')
    .map((item) => ({
      ...item,
      inlines: item.inlines.map((inline) =>
        inline.href ? { ...inline, text: shortUrl(inline.href) } : inline,
      ),
    }));
  return [
    {
      key: 'niet-gevonden',
      title: 'Niet gevonden',
      layout: 'list',
      items: missing.map((item) => ({ ...item, label: null })),
    },
    { key: 'bronnen', title: 'Bronnen', layout: 'groups', items: found },
  ];
};

export const parseBriefing = (markdown: string): ParsedBriefing => {
  const { raw, disclaimer } = readSections(markdown);
  const known = DEFINITIONS.map((definition) => buildSection(definition, raw));
  const hooks = known[0];
  const openingItem = hooks.items.find((item) => OPENING.test(textOf(item.inlines)));
  hooks.items = hooks.items.filter((item) => item !== openingItem);
  const unknown = raw
    .filter((section) => !KNOWN.has(normalize(section.title)))
    .map<BriefingSection>((section, index) => ({
      key: `overig-${index}`,
      title: section.title,
      layout: 'list',
      items: section.items,
    }));
  return {
    opening: openingItem ? textOf(openingItem.inlines).replace(OPENING, '').trim() : null,
    disclaimer,
    sections: [...known, ...unknown, ...splitSources(raw)].filter(
      (section) => section.items.length > 0,
    ),
  };
};
