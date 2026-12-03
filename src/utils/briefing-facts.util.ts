import { GROOTTE_LABELS, SECTOR_LABELS } from 'src/constants/lead-overview-labels';
import type { BriefingFact } from 'src/types/briefing-fact';

type Source = {
  naam?: string | null;
  functie?: string | null;
  bedrijf?: string | null;
  plaats?: string | null;
  sector?: string | null;
  grootte?: string | null;
  website?: string | null;
  linkedin?: string | null;
};

const clean = (value: string | null | undefined) => value?.trim() || null;
const withProtocol = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

// Compacte kerngegevens: persoon en functie, bedrijf en plaats, sector en grootte, website en LinkedIn.
export const briefingFacts = (source: Source): BriefingFact[] => {
  const facts: BriefingFact[] = [];
  const persoon = [clean(source.naam), clean(source.functie)].filter(Boolean).join(', ');
  if (persoon) facts.push({ key: 'persoon', text: persoon });
  const bedrijf = [clean(source.bedrijf), clean(source.plaats)].filter(Boolean).join(' · ');
  if (bedrijf) facts.push({ key: 'bedrijf', text: bedrijf });
  const sector = clean(source.sector);
  const grootte = clean(source.grootte);
  const profiel = [
    sector ? (SECTOR_LABELS[sector] ?? sector) : null,
    grootte ? `${GROOTTE_LABELS[grootte] ?? grootte} medewerkers` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  if (profiel) facts.push({ key: 'sector', text: profiel });
  const website = clean(source.website);
  if (website) facts.push({ key: 'website', text: shortUrl(website), href: withProtocol(website) });
  const linkedin = clean(source.linkedin);
  if (linkedin) facts.push({ key: 'linkedin', text: 'LinkedIn', href: withProtocol(linkedin) });
  return facts;
};
